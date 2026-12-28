import { useEffect, useRef } from "react";
import { asset } from "../../lib/asset";

/**
 * The landing page's moving background.
 *
 * One slice hangs from the hero pizza by strands of cheese. Its place on the
 * page follows the scroll, so scrolling down stretches the cheese behind every
 * section and scrolling up lets it shrink back. Toppings drift past at their
 * own depth. Everything is drawn on one screen-sized canvas that sits above
 * the section colours and below the content.
 */

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

/** Half the angle of the missing slice, as cut in pizza.webp and slice.webp. */
const HALF = (25 * Math.PI) / 180;

/**
 * Cheese strands. side: which cut edge; r: how far out along the cut;
 * w: thickness; snap: how long it gets, in screen heights, before it breaks.
 */
const STRANDS = [
  { side: -1, r: 0.3, w: 16, snap: 99, lane: -15, sag: 0.28, p: 0.4 },
  { side: 1, r: 0.36, w: 13, snap: 99, lane: 11, sag: 0.39, p: 2.1 },
  { side: -1, r: 0.52, w: 12, snap: 2.6, lane: -26, sag: 0.55, p: 3.3 },
  { side: 1, r: 0.56, w: 15, snap: 99, lane: 25, sag: 0.5, p: 5.2 },
  { side: -1, r: 0.72, w: 14, snap: 1.5, lane: -36, sag: 0.66, p: 1.2 },
  { side: 1, r: 0.75, w: 11, snap: 0.9, lane: 34, sag: 0.77, p: 4.4 },
  { side: 1, r: 0.18, w: 17, snap: 99, lane: -3, sag: 0.11, p: 0 },
  { side: -1, r: 0.86, w: 8, snap: 0.55, lane: -44, sag: 0.83, p: 2.8 },
  { side: 1, r: 0.88, w: 9, snap: 0.42, lane: 42, sag: 0.88, p: 0.9 },
];

/**
 * Drifting toppings. x: place across the hero; after the hero they keep to the
 * side margins so they never sit behind the text. y: start; z: depth (1 is
 * nearest); c: cell in toppings.webp.
 */
const TOPPINGS = [
  { c: 5, x: 0.13, y: 0.07, z: 0.35, s: 0.55 },
  { c: 4, x: 0.87, y: 0.44, z: 0.3, s: 0.5 },
  { c: 4, x: 0.1, y: 1.2, z: 0.4, s: 0.6 },
  { c: 0, x: 0.93, y: 2.5, z: 0.35, s: 0.65 },
  { c: 6, x: 0.9, y: 1.02, z: 0.45, s: 0.65 },
  { c: 8, x: 0.95, y: 1.85, z: 0.5, s: 0.85 },
  { c: 3, x: 0.03, y: 0.82, z: 0.55, s: 0.85 },
  { c: 7, x: 0.07, y: 1.88, z: 0.6, s: 0.8 },
  { c: 11, x: 0.95, y: 2.2, z: 0.65, s: 0.8 },
  { c: 2, x: 0.94, y: 0.2, z: 0.7, s: 0.85 },
  { c: 10, x: 0.04, y: 2.25, z: 0.75, s: 0.75 },
  { c: 1, x: 0.96, y: 1.42, z: 0.8, s: 1.1 },
  { c: 9, x: 0.03, y: 1.55, z: 0.85, s: 1 },
  { c: 2, x: 0.08, y: 2.62, z: 0.9, s: 0.95 },
  { c: 0, x: 0.06, y: 0.4, z: 0.95, s: 1 },
  { c: 5, x: 0.97, y: 0.62, z: 0.95, s: 0.95 },
];

type Pt = { x: number; y: number };

/** Blurring is slow on phones, so the slice's shadow is painted once and reused. */
function softShadow(img: HTMLImageElement) {
  const h = 260;
  const w = Math.round(h * (img.naturalWidth / img.naturalHeight));
  const pad = h * 0.2;
  const c = document.createElement("canvas");
  c.width = w + pad * 2;
  c.height = h + pad * 2;
  const g = c.getContext("2d");
  if (g) {
    g.shadowColor = "rgba(42,11,15,.5)";
    g.shadowBlur = 20;
    g.shadowOffsetX = 2000;
    g.drawImage(img, pad - 2000, pad, w, h);
  }
  return c;
}

export function CheesePull() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const pizza = document.querySelector<HTMLElement>(".hero-pizza");
    const plate = document.querySelector<HTMLElement>(".hero-plate");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !pizza || !plate) return;

    const calmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const load = (name: string) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => wake();
      img.src = asset(`img/${name}`);
      return img;
    };
    const slice = load("slice.webp");
    const toppings = load("toppings.webp");
    const ready = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let R = 0; // pizza radius
    let C: Pt = { x: 0, y: 0 }; // pizza centre on the page
    let tilt0 = 0; // where the gap points before scrolling
    let maxScroll = 1;
    let stops: Pt[] = []; // the route the slice takes down the page
    let landing = 0;
    let held = 0.72; // size of the slice once it has left the pizza
    let gutter = 20; // free space beside the content
    let heroEnd = 0;
    let shadow: HTMLCanvasElement | null = null; // the slice's soft shadow, drawn once

    let shown = window.scrollY; // smoothed scroll
    let swing = 0; // slice sway, driven by scroll speed
    let swingV = 0;
    let frame = 0;
    let last = 0;

    function measure() {
      W = document.documentElement.clientWidth;
      H = canvas!.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      const top = window.scrollY;
      const pr = plate!.getBoundingClientRect();
      R = pr.width / 2;
      C = { x: pr.left + R, y: pr.top + top + R };
      tilt0 = W < 761 ? 0.6 : 1.02;
      gutter = (W - Math.min(1200, W - (W < 900 ? 40 : 192))) / 2;
      heroEnd = document.querySelector<HTMLElement>(".hero")!.offsetHeight;
      shadow = null;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      // On phones the text leaves a lane on the right; on wide screens the margin is the lane.
      // The slice may run off the screen edge a little, but never over the text.
      held = W < 761 ? 0.66 : W < 1400 ? 0.46 : 0.54;
      const lane = W < 900 ? Math.max(W - 36, W - 88 + R * held * 0.45 + 4) : Math.max(W - gutter * 0.46, W - gutter + R * held * 0.45 + 8);
      stops = [{ x: C.x, y: C.y + R }];
      document.querySelectorAll<HTMLElement>("[data-cheese]").forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const x = lane + (i % 2 ? Math.min(12, gutter * 0.12) : 0);
        stops.push({ x, y: r.top + top + r.height * (i ? 0.2 : 0.01) }, { x, y: r.top + top + r.height * 0.82 });
      });
      const end = document.querySelector<HTMLElement>("[data-cheese-end]");
      const er = end?.getBoundingClientRect();
      landing = er ? er.top + top + er.height / 2 : maxScroll + H * 0.5;
      stops.push({ x: W / 2, y: landing });
    }

    /** Sideways position of the route at a given height on the page. */
    function routeX(y: number) {
      if (y <= stops[0].y) return stops[0].x;
      for (let i = 1; i < stops.length; i++) {
        if (y <= stops[i].y) {
          const a = stops[i - 1];
          const b = stops[i];
          return mix(a.x, b.x, ease((y - a.y) / Math.max(1, b.y - a.y)));
        }
      }
      return stops[stops.length - 1].x;
    }

    /** Fills one ribbon whose width changes along its length. */
    function ribbon(pts: Pt[], widths: number[], cut: number, color: string, scale: number, dx: number, dy: number) {
      const n = pts.length;
      if (n < 2) return;
      ctx!.fillStyle = color;
      ctx!.beginPath();
      const side = (i: number, dir: number) => {
        const a = pts[Math.max(0, i - 1)];
        const b = pts[Math.min(n - 1, i + 1)];
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const w = (widths[i] * scale) / 2;
        return [pts[i].x + dx - ((b.y - a.y) / len) * w * dir, pts[i].y + dy + ((b.x - a.x) / len) * w * dir] as const;
      };
      for (let i = 0; i < n; i++) ctx!.lineTo(...side(i, 1));
      for (let i = n - 1; i >= 0; i--) ctx!.lineTo(...side(i, -1));
      ctx!.closePath();
      ctx!.fill();
      // A snapped strand ends in a small round drip.
      if (cut) {
        const i = cut > 0 ? n - 1 : 0;
        ctx!.beginPath();
        ctx!.arc(pts[i].x + dx, pts[i].y + dy, (widths[i] * scale) / 2, 0, TAU);
        ctx!.fill();
      }
    }

    function draw(calm: boolean) {
      const s = shown;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, W, H);

      /* Toppings: nearer ones travel faster and turn more. */
      if (ready(toppings)) {
        const cw = toppings.naturalWidth / 4;
        const ch = toppings.naturalHeight / 3;
        const base = W < 761 ? 74 : clamp(W * 0.085, 84, 130);
        const span = Math.max(H * 1.5, 900);
        for (const t of TOPPINGS) {
          const size = base * t.s * (0.62 + t.z * 0.5);
          const travel = calm ? s : s * (0.35 + t.z * 0.95);
          const y = (((t.y * H - travel) % span) + span) % span;
          const py = y > span - size ? y - span : y;
          if (py < -size || py > H + size) continue;
          const left = t.x < 0.5;
          const room = W < 900 && !left ? 64 : gutter - 4;
          const aside = Math.min(room * 0.5, room - size / 2);
          const inHero = 1 - ease((py + s - heroEnd * 0.78) / (heroEnd * 0.2));
          const drift = calm ? 0 : Math.sin(s * 0.0021 * t.z + t.y * 5) * 14 * t.z * inHero;
          const px = mix(left ? aside : W - aside, t.x * W, inHero) + drift;
          ctx!.save();
          ctx!.translate(px, py);
          ctx!.rotate(t.y * 4 + (calm ? 0 : s * 0.0016 * t.z * (left ? 1 : -1) + swing * 0.5 * t.z));
          ctx!.globalAlpha = 0.72 + t.z * 0.28;
          ctx!.drawImage(toppings, (t.c % 4) * cw, Math.floor(t.c / 4) * ch, cw, ch, -size / 2, (-size / 2) * (ch / cw), size, size * (ch / cw));
          ctx!.restore();
        }
        ctx!.globalAlpha = 1;
      }

      /* Where the slice is. It starts beside the gap, then takes the route down. */
      const go = calm ? 0 : ease(s / (H * 0.75));
      const tilt = mix(tilt0, 0, go);
      pizza!.style.transform = `rotate(${-tilt}rad)`;
      const out = R * (W < 761 ? 0.2 : 0.26) + (calm ? 0 : Math.min(s, H) * 0.12);
      const seat = { x: C.x + Math.sin(tilt) * out, y: C.y + Math.cos(tilt) * out };
      const size = mix(1, held, ease(s / (H * 1.5)));
      const endMix = ease((s - (maxScroll - H * 0.9)) / (H * 0.9));
      const holdY = s + mix(H * (W < 761 ? 0.5 : 0.46), landing - maxScroll - R * size * 0.58, endMix);
      const tipY = mix(seat.y, Math.max(holdY, seat.y), go);
      const tip = { x: mix(seat.x, routeX(tipY + R * 0.5), go), y: tipY };
      const angle = -tilt + (calm ? 0 : swing);

      const k = clamp(R / 250, 0.62, 1.25);
      const onSlice = (side: number, r: number): Pt => {
        const a = side * (HALF - Math.asin(Math.min(0.9, (15 * k) / (r * R * size))));
        const lx = Math.sin(a) * r * R * size;
        const ly = Math.cos(a) * r * R * size;
        return { x: tip.x + lx * Math.cos(angle) - ly * Math.sin(angle), y: tip.y + lx * Math.sin(angle) + ly * Math.cos(angle) };
      };
      const onPizza = (side: number, r: number): Pt => {
        const a = side * (HALF + Math.asin(Math.min(0.9, (15 * k) / (r * R)))) + tilt;
        return { x: C.x + Math.sin(a) * r * R, y: C.y + Math.cos(a) * r * R };
      };

      const sliceH = R * size;
      const sliceW = sliceH * (slice.naturalWidth / Math.max(1, slice.naturalHeight));
      const onTop = (paint: () => void) => {
        ctx!.save();
        ctx!.translate(tip.x, tip.y - s);
        ctx!.rotate(angle);
        paint();
        ctx!.restore();
      };
      if (ready(slice)) {
        shadow ??= softShadow(slice);
        const pad = sliceH * 0.2;
        ctx!.save();
        ctx!.translate(R * 0.035, R * 0.06);
        onTop(() => ctx!.drawImage(shadow!, -sliceW / 2 - pad, -pad, sliceW + pad * 2, sliceH + pad * 2));
        ctx!.restore();
      }

      /* Cheese. Longer means thinner, and the outer strands snap first. */
      const strands = STRANDS.map((d) => {
        const a = onPizza(d.side, d.r);
        const b = onSlice(d.side, d.r);
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const over = len / H - d.snap;
        const broken = ease(over / 0.22);
        const thin = 1 / Math.sqrt(1 + len / (H * 0.42));
        const far = ease((len - H * 0.35) / (H * 0.9));
        const rows: { pts: Pt[]; widths: number[]; cut: number }[] = [];
        const at = (t: number): Pt => {
          const y = mix(a.y, b.y, t);
          const slack = d.sag * R * 0.16 * (1 - clamp(len / (H * 0.7))) * 4 * t * (1 - t);
          const near = mix(a.x, b.x, t);
          const fromA = ease((y - a.y) / (R * 1.5));
          const toB = ease((b.y - y) / (R * 1.15));
          const wave = Math.sin(y * 0.0062 + d.p) * 7 + Math.sin(y * 0.017 + d.p * 2 - swing * 9) * (2 + Math.abs(swing) * 22);
          const along = routeX(y) + (d.lane * k + wave) * mix(1, 0.55, far);
          return { x: mix(near, along, far * fromA * toB), y: y + slack };
        };
        const widthAt = (px: number, tail: number) => {
          // Flares out where it leaves the crust, then narrows quickly.
          const flare = 3.1 * Math.exp(-px / (13 * k + 3)) + 0.75 * Math.exp(-px / (36 * k + 14));
          const neck = d.w * k * mix(0.46, 0.44, far) * thin;
          return Math.max(2.2, neck + d.w * k * flare * mix(1, 0.62, far)) * tail;
        };
        const build = (t0: number, t1: number, cut: 0 | 1 | -1) => {
          // Only the part that is on screen needs points.
          const dy = b.y - a.y;
          let lo = t0;
          let hi = t1;
          if (dy > 200) {
            lo = Math.max(t0, (s - 60 - a.y) / dy);
            hi = Math.min(t1, (s + H + 60 - a.y) / dy);
          }
          if (hi <= lo) return;
          const n = Math.round(clamp(((hi - lo) * len) / 14, 14, 90));
          const pts: Pt[] = [];
          const widths: number[] = [];
          for (let i = 0; i <= n; i++) {
            const t = mix(lo, hi, i / n);
            const p = at(t);
            const edge = Math.min(t, 1 - t) * len;
            const tip2 = cut === 0 ? 1 : 0.35 + 0.65 * clamp((cut === 1 ? t1 - t : t - t0) / Math.max(0.0001, t1 - t0));
            pts.push({ x: p.x, y: p.y - s });
            widths.push(widthAt(edge, tip2));
          }
          rows.push({ pts, widths, cut });
        };
        if (broken <= 0) build(0, 1, 0);
        else {
          const tail = (0.24 + 0.1 * Math.sin(d.p * 3)) * R;
          build(0, mix(0.5, Math.min(0.5, tail / len), broken), 1);
          build(1 - mix(0.5, Math.min(0.5, (tail * 0.6) / len), broken), 1, -1);
        }
        return rows;
      });
      const layer = (color: string, scale: number, dx: number, dy: number) => {
        for (const rows of strands) for (const r of rows) ribbon(r.pts, r.widths, r.cut, color, scale, dx, dy);
      };
      // The cheese comes out of the cut edges, so it is hidden under the pizza
      // itself and tucked behind the slice.
      ctx!.save();
      ctx!.beginPath();
      ctx!.rect(-W, -H, W * 3, H * 3);
      ctx!.moveTo(C.x, C.y - s);
      ctx!.arc(C.x, C.y - s, R * 0.985, Math.PI / 2 - (tilt + HALF + 0.012), Math.PI / 2 - (tilt - HALF - 0.012 + TAU), true);
      ctx!.closePath();
      ctx!.clip("evenodd");
      layer("rgba(42,11,15,.15)", 1.05, 4 * k, 7 * k);
      layer("#dd9527", 1.16, 0, 0);
      layer("#fbcf62", 0.94, -0.3, -0.3);
      layer("#ffe59b", 0.62, -0.7, -0.5);
      layer("#fff7d6", 0.2, -1.3, -0.8);
      ctx!.restore();
      if (ready(slice)) onTop(() => ctx!.drawImage(slice, -sliceW / 2, 0, sliceW, sliceH));
    }

    function tick(now: number) {
      frame = 0;
      const calm = calmQuery.matches;
      const dt = clamp((now - (last || now - 16)) / 16.67, 0.4, 3);
      last = now;
      const target = clamp(window.scrollY, 0, maxScroll);
      const before = shown;
      // Following the finger closely keeps the cheese stuck to the pizza.
      shown = calm ? target : mix(shown, target, 1 - Math.pow(0.42, dt));
      if (Math.abs(target - shown) < 0.2) shown = target;
      const speed = (shown - before) / dt;
      swingV += (clamp(-speed * 0.0075, -0.42, 0.42) - swing) * 0.085 * dt;
      swingV *= Math.pow(0.86, dt);
      swing += swingV * dt;
      draw(calm);
      if (shown !== target || Math.abs(swing) > 0.0006 || Math.abs(swingV) > 0.0006) wake();
      else {
        swing = 0;
        last = 0;
      }
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    const resize = () => {
      measure();
      wake();
    };

    measure();
    wake();
    const ro = new ResizeObserver(resize);
    ro.observe(document.body);
    ro.observe(canvas);
    window.addEventListener("scroll", wake, { passive: true });
    calmQuery.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", wake);
      calmQuery.removeEventListener("change", wake);
    };
  }, []);

  return <canvas ref={canvasRef} className="cheese" aria-hidden="true" />;
}
