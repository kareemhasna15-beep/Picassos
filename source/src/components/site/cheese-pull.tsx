import { useEffect, useRef } from "react";
import { asset } from "../../lib/asset";
import { cheeseRenderer, MAX_POINTS } from "./cheese-gl";

/**
 * The landing page's moving background.
 *
 * One slice hangs from the hero pizza by strands of cheese. Its place on the
 * page follows the scroll, so scrolling down stretches the cheese behind every
 * section and scrolling up lets it shrink back. Toppings drift past at their
 * own depth.
 *
 * Kept light for phones: the slice, its shadow and the toppings are plain
 * images that only ever get moved, and the cheese is drawn by the graphics chip
 * (cheese-gl.ts). While the pizza is on screen the cheese scrolls with the page,
 * so the two can never drift apart.
 */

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

export function CheesePull() {
  const toppingsRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = stage?.querySelector("canvas");
    const slice = stage?.querySelector<HTMLElement>(".pull-slice");
    const shadow = stage?.querySelector<HTMLElement>(".pull-shadow");
    const pizza = document.querySelector<HTMLElement>(".hero-pizza");
    const plate = document.querySelector<HTMLElement>(".hero-plate");
    const hero = document.querySelector<HTMLElement>(".hero");
    if (!toppingsRef.current || !stage || !canvas || !slice || !shadow || !pizza || !plate || !hero) return;
    const bits = [...toppingsRef.current.children] as HTMLElement[];

    // If nothing can be drawn, the slice stays beside the pizza, as it is in the HTML.
    let cheese = cheeseRenderer(canvas);
    const calmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let W = 0;
    let H = 0;
    let sharp = 2; // most canvas pixels per screen point; lowered if frames run slow
    let R = 0; // pizza radius
    let C: Pt = { x: 0, y: 0 }; // pizza centre on the page
    let tilt0 = 0; // where the gap points before scrolling
    let maxScroll = 1;
    let stops: Pt[] = []; // the route the slice takes down the page
    let landing = 0;
    let held = 0.66; // size of the slice once it has left the pizza
    let gutter = 20; // free space beside the content
    let heroEnd = 0;
    let base = 74; // topping size

    let shown = 0; // scroll position being drawn
    let swing = 0; // slice sway, driven by scroll speed
    let swingV = 0;
    let frame = 0;
    let last = 0;
    let slow = 0;
    let pinned: boolean | null = null;
    let live = false;

    function sizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, W < 900 ? sharp : Math.min(sharp, 1.5));
      cheese?.resize(W, H, dpr);
    }

    function measure() {
      W = document.documentElement.clientWidth;
      H = stage!.clientHeight;
      sizeCanvas();
      const top = window.scrollY;
      const pr = plate!.getBoundingClientRect();
      R = pr.width / 2;
      C = { x: pr.left + R, y: pr.top + top + R };
      tilt0 = W < 761 ? 0.6 : 1.02;
      gutter = (W - Math.min(1200, W - (W < 900 ? 40 : 192))) / 2;
      heroEnd = hero!.offsetHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - H);
      // On phones the text leaves a lane on the right; on wide screens the margin is the lane.
      // The slice may run off the screen edge a little, but never over the text.
      held = W < 761 ? 0.66 : W < 1400 ? 0.46 : 0.54;
      const half = R * held * 0.45;
      const lane = W < 900 ? Math.max(W - 36, W - 84 + half) : Math.max(W - gutter * 0.46, W - gutter + half + 8);
      stops = [{ x: C.x, y: C.y + R }];
      document.querySelectorAll<HTMLElement>("[data-cheese]").forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const x = lane + (i % 2 ? Math.min(12, gutter * 0.12) : 0);
        stops.push({ x, y: r.top + top + r.height * (i ? 0.2 : 0.01) }, { x, y: r.top + top + r.height * 0.82 });
      });
      const er = document.querySelector<HTMLElement>("[data-cheese-end]")?.getBoundingClientRect();
      landing = er ? er.top + top + er.height / 2 : maxScroll + H * 0.5;
      stops.push({ x: W / 2, y: landing });

      base = W < 761 ? 74 : clamp(W * 0.085, 84, 130);
      slice!.style.height = `${R}px`;
      shadow!.style.height = `${R * 1.4}px`;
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

    /** Toppings: nearer ones travel faster and turn more. */
    function moveToppings(s: number, calm: boolean) {
      const span = Math.max(H * 1.5, 900);
      TOPPINGS.forEach((t, i) => {
        const size = base * t.s * (0.62 + t.z * 0.5);
        const travel = calm ? s : s * (0.35 + t.z * 0.95);
        const y = (((t.y * H - travel) % span) + span) % span;
        const py = y > span - size ? y - span : y;
        const off = py < -size || py > H + size;
        const el = bits[i];
        if (off) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
          return;
        }
        const left = t.x < 0.5;
        const room = W < 900 && !left ? 64 : gutter - 4;
        const aside = Math.min(room * 0.5, room - size / 2);
        const inHero = 1 - ease((py + s - heroEnd * 0.78) / (heroEnd * 0.2));
        const drift = calm ? 0 : Math.sin(s * 0.0021 * t.z + t.y * 5) * 14 * t.z * inHero;
        const px = mix(left ? aside : W - aside, t.x * W, inHero) + drift;
        const turn = t.y * 4 + (calm ? 0 : s * 0.0016 * t.z * (left ? 1 : -1) + swing * 0.5 * t.z);
        el.style.transform = `translate3d(${(px - size / 2).toFixed(1)}px,${(py - size / 2).toFixed(1)}px,0) rotate(${turn.toFixed(3)}rad)`;
        if (el.style.visibility !== "visible") el.style.visibility = "visible";
      });
    }

    const X = new Float32Array(MAX_POINTS);
    const Y = new Float32Array(MAX_POINTS);
    const N = new Float32Array(MAX_POINTS); // width at each point

    function draw(calm: boolean) {
      const s = shown;
      moveToppings(s, calm);
      if (!cheese) return;

      // Scroll with the page while the pizza is in view, stay on screen after that.
      const pin = s < C.y + R * 1.3;
      if (pin !== pinned) {
        pinned = pin;
        stage!.style.position = pin ? "absolute" : "fixed";
        if (!pin) stage!.style.transform = "none";
      }
      if (pin) stage!.style.transform = `translate3d(0,${s}px,0)`;

      /* Where the slice is. It starts beside the gap, then takes the route down. */
      const go = calm ? 0 : ease(s / (H * 0.75));
      const tilt = mix(tilt0, 0, go);
      if (pin) pizza!.style.transform = `rotate(${-tilt}rad)`;
      const out = R * (W < 761 ? 0.2 : 0.26) + (calm ? 0 : Math.min(s, H) * 0.12);
      const seatY = C.y + Math.cos(tilt) * out;
      const size = mix(1, held, ease(s / (H * 1.5)));
      const endMix = ease((s - (maxScroll - H * 0.9)) / (H * 0.9));
      const holdY = s + mix(H * (W < 761 ? 0.5 : 0.46), landing - maxScroll - R * size * 0.58, endMix);
      const tipY = mix(seatY, Math.max(holdY, seatY), go);
      const tipX = mix(C.x + Math.sin(tilt) * out, routeX(tipY + R * 0.5), go);
      const angle = -tilt + (calm ? 0 : swing);
      const place = (dx: number, dy: number) =>
        `translate3d(${(tipX + dx).toFixed(2)}px,${(tipY - s + dy).toFixed(2)}px,0) rotate(${angle.toFixed(4)}rad) scale(${size.toFixed(4)}) translateX(-50%)`;
      slice!.style.transform = place(0, 0);
      shadow!.style.transform = `${place(R * 0.035, R * 0.06)} translateY(${(-R * 0.2).toFixed(1)}px)`;

      /* Cheese. Longer means thinner, and the outer strands snap first. */
      const k = clamp(R / 250, 0.62, 1.25);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      cheese.begin();
      for (const d of STRANDS) {
        // One end under the pizza's cut edge, the other tucked behind the slice.
        const pa = d.side * (HALF + Math.asin(Math.min(0.9, (15 * k) / (d.r * R)))) + tilt;
        const ax = C.x + Math.sin(pa) * d.r * R;
        const ay = C.y + Math.cos(pa) * d.r * R;
        const sr = d.r * R * size;
        const sa = d.side * (HALF - Math.asin(Math.min(0.9, (15 * k) / sr)));
        const lx = Math.sin(sa) * sr;
        const ly = Math.cos(sa) * sr;
        const bx = tipX + lx * cos - ly * sin;
        const by = tipY + lx * sin + ly * cos;

        const len = Math.hypot(bx - ax, by - ay);
        const dy = by - ay;
        const broken = ease((len / H - d.snap) / 0.22);
        const thin = 1 / Math.sqrt(1 + len / (H * 0.42));
        const far = ease((len - H * 0.35) / (H * 0.9));
        const neck = d.w * k * mix(0.46, 0.44, far) * thin;
        const flareW = d.w * k * mix(1, 0.62, far);
        const slack = d.sag * R * 0.16 * (1 - clamp(len / (H * 0.7))) * 4;

        const build = (t0: number, t1: number, cut: 0 | 1 | -1) => {
          // Only the part that is on screen needs points.
          let lo = t0;
          let hi = t1;
          if (dy > 200) {
            lo = Math.max(t0, (s - 60 - ay) / dy);
            hi = Math.min(t1, (s + H + 60 - ay) / dy);
          }
          if (hi <= lo) return;
          const n = Math.round(clamp(((hi - lo) * len) / 16, 14, MAX_POINTS - 1));
          for (let i = 0; i <= n; i++) {
            const t = mix(lo, hi, i / n);
            const y = mix(ay, by, t);
            const near = mix(ax, bx, t);
            let x = near;
            if (far > 0) {
              const wave = Math.sin(y * 0.0062 + d.p) * 7 + Math.sin(y * 0.017 + d.p * 2 - swing * 9) * (2 + Math.abs(swing) * 22);
              const along = routeX(y) + (d.lane * k + wave) * mix(1, 0.55, far);
              x = mix(near, along, far * ease((y - ay) / (R * 1.5)) * ease((by - y) / (R * 1.15)));
            }
            // Flares out where it leaves the crust, then narrows quickly.
            const edge = Math.min(t, 1 - t) * len;
            const flare = 3.1 * Math.exp(-edge / (13 * k + 3)) + 0.75 * Math.exp(-edge / (36 * k + 14));
            // A snapped strand tapers to a small round drip.
            const left = cut === 0 ? 1 : (cut === 1 ? t1 - t : t - t0) / Math.max(0.0001, t1 - t0);
            const tail = cut === 0 ? 1 : (0.35 + 0.65 * left) * Math.sqrt(clamp(left * 14));
            X[i] = x;
            Y[i] = y + slack * t * (1 - t) - s;
            N[i] = Math.max(2.2, neck + flareW * flare) * tail;
          }
          cheese!.strand(X, Y, N, n + 1);
        };
        if (broken <= 0) build(0, 1, 0);
        else {
          const tail = (0.24 + 0.1 * Math.sin(d.p * 3)) * R;
          build(0, mix(0.5, Math.min(0.5, tail / len), broken), 1);
          build(1 - mix(0.5, Math.min(0.5, (tail * 0.6) / len), broken), 1, -1);
        }
      }
      cheese.end({ x: C.x, y: C.y - s, r: R * 0.985, tilt, half: HALF + 0.012, shadow: 6 * k });

      if (!live) {
        live = true;
        stage!.dataset.live = "";
        plate!.dataset.live = ""; // hides the still slice that was in the HTML
      }
    }

    function tick(now: number) {
      frame = 0;
      const calm = calmQuery.matches;
      const gap = last ? now - last : 16.67;
      const dt = clamp(gap / 16.67, 0.4, 3);
      last = now;
      const before = shown;
      shown = clamp(window.scrollY, 0, maxScroll);
      const speed = (shown - before) / dt;
      swingV += (clamp(-speed * 0.0075, -0.42, 0.42) - swing) * 0.085 * dt;
      swingV *= Math.pow(0.86, dt);
      swing += swingV * dt;
      // A phone that can't keep up gets a softer, cheaper canvas.
      slow = clamp(slow + (gap > 26 ? 1 : -1), 0, 14);
      if (slow === 14 && sharp > 1.25) {
        sharp = sharp > 1.5 ? 1.5 : 1.25;
        slow = 0;
        sizeCanvas();
      }
      draw(calm);
      if (!calm && (shown !== before || Math.abs(swing) > 0.0008 || Math.abs(swingV) > 0.0008)) wake();
      else {
        swing = 0;
        swingV = 0;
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
    const lost = (e: Event) => {
      e.preventDefault();
      cheese = null;
    };
    const restored = () => {
      cheese = cheeseRenderer(canvas);
      resize();
    };

    shown = window.scrollY;
    measure();
    wake();
    const ro = new ResizeObserver(resize);
    ro.observe(document.body);
    ro.observe(stage);
    window.addEventListener("scroll", wake, { passive: true });
    calmQuery.addEventListener("change", wake);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", wake);
      calmQuery.removeEventListener("change", wake);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      delete stage.dataset.live;
      delete plate.dataset.live;
    };
  }, []);

  return (
    <>
      <div className="bits" aria-hidden="true" ref={toppingsRef}>
        {TOPPINGS.map((t, i) => (
          <i
            key={i}
            style={{
              backgroundImage: `url(${asset("img/toppings.webp")})`,
              backgroundPosition: `${((t.c % 4) / 3) * 100}% ${(Math.floor(t.c / 4) / 2) * 100}%`,
              opacity: 0.72 + t.z * 0.28,
              width: `calc(var(--bit) * ${(t.s * (0.62 + t.z * 0.5)).toFixed(4)})`,
              // Where it sits before any scrolling, so it is there from the first paint.
              ...(t.y < 0.95 && {
                visibility: "visible" as const,
                transform: `translate(calc(${t.x * 100}vw - 50%), calc(${t.y * 100}lvh - 50%)) rotate(${(t.y * 4).toFixed(3)}rad)`,
              }),
            }}
          />
        ))}
      </div>
      <div className="pull" aria-hidden="true" ref={stageRef}>
        <img className="pull-shadow" src={asset("img/slice-shadow.webp")} alt="" />
        <canvas />
        <img className="pull-slice" src={asset("img/slice.webp")} alt="" />
      </div>
    </>
  );
}
