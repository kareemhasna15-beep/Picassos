import { useEffect, useRef, type CSSProperties } from "react";
import { asset } from "../../lib/asset";

/**
 * The hero pizza, the slice pulled out of it, and the toppings behind the page.
 *
 * The phone's own scrolling does the moving, so nothing can lag behind a finger:
 * - The slice is `position: sticky`. It leaves the pizza by itself as the page
 *   scrolls, and comes to rest on the plate at the end of its track.
 * - The cheese is one long picture fixed to the slice. It runs up underneath the
 *   pizza, so the further apart they get, the more of it shows.
 * - Toppings are part of the page and only get a small extra push (site.css).
 * What is left (swinging over to the side, turning, thinning out) is handed to
 * the browser as scroll-linked animations. Older browsers do that part in
 * script, where a late frame can't be seen because those changes are gradual.
 */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

type Timeline = AnimationTimeline & { __scroll?: true };
declare global {
  interface Window {
    ScrollTimeline?: new (o: { source: Element; axis: "block" }) => Timeline;
  }
}

/* ------------------------------------------------------------------ pizza */

export function HeroPizza() {
  const plateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const plate = plateRef.current!;
    const get = (name: string) => plate.querySelector<HTMLElement>(name)!;
    const track = get(".pull");
    const stick = get(".pull-stick");
    const hang = get(".pull-hang");
    const cheese = get(".pull-cheese");
    const spin = get(".hero-spin");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let undo = () => {};

    /** Works out the slice's whole journey for this screen size. */
    function setUp() {
      undo();
      undo = () => {};
      if (calm.matches) {
        delete plate.dataset.live;
        return;
      }
      plate.dataset.live = "";
      const root = document.documentElement;
      const W = root.clientWidth;
      const H = root.clientHeight;
      const top = window.scrollY;
      const box = plate.getBoundingClientRect();
      const R = box.width / 2;
      const cy = box.top + top + R;
      const phone = W < 761;
      const tilt = phone ? 0.6 : 1.02;
      const seat = R * (phone ? 0.2 : 0.26);
      const seatX = Math.sin(tilt) * seat;
      const seatY = Math.cos(tilt) * seat;
      const hold = parseFloat(getComputedStyle(stick).top) || H * 0.55;
      // Final size. The slice may run off the screen edge a little, but never over the text.
      const held = phone ? 0.66 : W < 1400 ? 0.46 : 0.54;
      const half = R * held * 0.45;
      const gutter = Math.max(96, (W - 1200) / 2);
      const lane = (W < 900 ? Math.max(W - 36, W - 84 + half) : Math.max(W - gutter * 0.46, W - gutter + half + 8)) - W / 2;

      // The track ends where the slice lies in the middle of the plate.
      const end = document.querySelector("[data-cheese-end]")!.getBoundingClientRect();
      const rest = end.top + top + end.height / 2 - R * held * 0.56;
      const below = R * 1.2; // room for the slice itself under its tip
      track.style.height = `${rest - cy + below}px`;
      stick.style.marginBottom = `${below}px`;

      const max = Math.max(1, root.scrollHeight - H);
      const gone = cy + R * 0.95; // the pizza has left the screen
      const drop = phone ? 64 : 130;
      const pose = (s: number) => {
        const over = ease((s - (max - H * 1.1)) / (H * 0.95));
        const toLane = ease((s - (phone ? 0.03 : 0.15) * H) / ((phone ? 0.7 : 0.85) * H));
        const x = mix(mix(seatX, lane, toLane), 0, over);
        const first = 1 - clamp(s / (H * 0.5));
        const extra = drop * (1 - first * first) * (1 - ease((s - gone) / (H * 0.7)));
        const tip = Math.min(Math.max(cy + seatY, s + hold), rest) + extra;
        // Strands always point back at the pizza's centre, and its gap faces the slice.
        const aim = Math.atan2(x, tip - cy);
        const sway = 0.05 * Math.sin((s - gone) * 0.0042) - 0.2 * over;
        const angle = mix(aim, sway, ease((s - gone) / (H * 0.6)));
        const size = mix(1, held, ease(s / (H * 1.3)));
        // The strands spread upwards in the picture; this keeps them lined up with the gap.
        const reach = (Math.hypot(x, tip - cy) / R - 0.45) / size;
        const thin = mix(Math.min(1, 1 / ((1 + 0.2 * Math.max(0, reach)) * size)), 0.6, ease((s - gone) / (H * 0.8)));
        return {
          hang: `translate3d(${x.toFixed(2)}px,${extra.toFixed(2)}px,0) rotate(${(-angle).toFixed(4)}rad) scale(${size.toFixed(4)})`,
          cheese: `translateX(-50%) scaleX(${thin.toFixed(4)})`,
          spin: `rotate(${(-aim).toFixed(4)}rad)`,
        };
      };

      const parts = { hang, cheese, spin };
      if (window.ScrollTimeline) {
        const steps: number[] = [];
        for (let s = 0; s < max; s += s < gone + H ? 20 : s > max - H * 1.3 ? 30 : 90) steps.push(s);
        steps.push(max);
        const poses = steps.map(pose);
        const timeline = new window.ScrollTimeline({ source: root, axis: "block" });
        const running = (Object.keys(parts) as (keyof typeof parts)[]).map((k) =>
          parts[k].animate(
            poses.map((p, i) => ({ transform: p[k], offset: steps[i] / max })),
            { fill: "both", timeline },
          ),
        );
        undo = () => running.forEach((a) => a.cancel());
        return;
      }

      // No scroll-linked animations here: ease towards the same poses in script.
      const bits = [...document.querySelectorAll<HTMLElement>(".bits i")].map((el) => {
        const c = getComputedStyle(el);
        const y = el.offsetTop;
        return { el, y, h: el.offsetHeight, far: +c.getPropertyValue("--far"), a: +c.getPropertyValue("--a"), b: +c.getPropertyValue("--b") };
      });
      let shown = window.scrollY;
      let frame = 0;
      let last = 0;
      const draw = () => {
        const p = pose(shown);
        hang.style.transform = p.hang;
        cheese.style.transform = p.cheese;
        spin.style.transform = p.spin;
        for (const b of bits) {
          const t = (shown + H - b.y) / (H + b.h);
          if (t < -0.2 || t > 1.2) continue;
          b.el.style.transform = `translate3d(0,${((1 - 2 * t) * b.far).toFixed(1)}px,0) rotate(${mix(b.a, b.b, t).toFixed(3)}rad)`;
        }
      };
      const tick = (now: number) => {
        const dt = clamp((now - (last || now - 16)) / 16.67, 0.3, 3);
        last = now;
        const to = clamp(window.scrollY, 0, max);
        shown = mix(shown, to, 1 - Math.pow(0.72, dt));
        if (Math.abs(to - shown) < 0.3) shown = to;
        draw();
        frame = shown === to ? 0 : requestAnimationFrame(tick);
        if (!frame) last = 0;
      };
      const wake = () => {
        frame ||= requestAnimationFrame(tick);
      };
      draw();
      window.addEventListener("scroll", wake, { passive: true });
      undo = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", wake);
      };
    }

    setUp();
    let size = "";
    const ro = new ResizeObserver(() => {
      // The track's own height never changes the page, so this only runs for real changes.
      const now = `${document.documentElement.clientWidth} ${document.documentElement.clientHeight} ${document.documentElement.scrollHeight} ${plate.offsetTop}`;
      if (now === size) return;
      if (size) setUp();
      size = now;
    });
    ro.observe(document.body);
    calm.addEventListener("change", setUp);
    return () => {
      undo();
      ro.disconnect();
      calm.removeEventListener("change", setUp);
    };
  }, []);

  return (
    <div className="hero-plate" ref={plateRef}>
      <div className="pull" aria-hidden="true">
        <div className="pull-stick">
          <div className="pull-hang">
            <img className="pull-shadow" src={asset("img/slice-shadow.webp")} alt="" />
            <img className="pull-cheese" src={asset("img/cheese.webp")} alt="" />
            <img className="pull-slice" src={asset("img/slice.webp")} alt="" fetchPriority="high" />
          </div>
        </div>
      </div>
      <div className="hero-spin">
        <img className="hero-roots" src={asset("img/cheese-roots.webp")} alt="" />
        <img
          className="hero-pizza"
          src={asset("img/pizza.webp")}
          srcSet={`${asset("img/pizza-s.webp")} 880w, ${asset("img/pizza.webp")} 1200w`}
          sizes="(max-width: 760px) 60vw, 54vw"
          alt="Pepperoni pizza with one slice being pulled away by strands of cheese"
          width={1200}
          height={1200}
          fetchPriority="high"
        />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- toppings */

/** c: cell in toppings.webp; x, y: place on the first screen in percent; k: size; z: depth, 1 is nearest. */
const FIRST = [
  { c: 9, x: 3, y: 5, k: 1.04, z: 0.8 },
  { c: 5, x: 13, y: 8, k: 0.44, z: 0.3 },
  { c: 2, x: 95, y: 20, k: 0.82, z: 0.6 },
  { c: 8, x: 95, y: 35, k: 0.74, z: 0.4 },
  { c: 7, x: 6, y: 38, k: 0.74, z: 0.55 },
  { c: 0, x: 6, y: 41, k: 1.08, z: 0.9 },
  { c: 4, x: 87, y: 44, k: 0.4, z: 0.25 },
  { c: 5, x: 97, y: 62, k: 1.04, z: 0.85 },
  { c: 11, x: 95, y: 71, k: 0.75, z: 0.5 },
  { c: 10, x: 4, y: 74, k: 0.75, z: 0.65 },
  { c: 3, x: 3, y: 83, k: 0.76, z: 0.45 },
];

/** The rest of the page: cell, depth and size, spread down both side margins. */
const REST: [cell: number, depth: number, size: number, right?: 1][] = [
  [6, 0.45, 0.58, 1], [2, 0.9, 1], [1, 0.8, 1.1, 1], [4, 0.2, 0.5], [9, 0.7, 1], [0, 0.35, 0.6, 1], [7, 0.55, 0.8],
  [5, 0.9, 0.95, 1], [10, 0.3, 0.6], [8, 0.6, 0.85, 1], [3, 0.75, 0.9], [2, 0.25, 0.6, 1], [0, 0.95, 1.1], [11, 0.65, 0.85, 1],
  [6, 0.35, 0.55], [9, 0.85, 1, 1], [5, 0.5, 0.7], [4, 0.25, 0.5, 1], [7, 0.8, 0.95], [1, 0.95, 1.15, 1], [2, 0.6, 0.85],
  [3, 0.4, 0.7, 1], [8, 0.7, 0.9], [10, 0.8, 0.85, 1], [0, 0.55, 0.85], [6, 0.9, 0.8, 1], [11, 0.3, 0.6], [5, 0.75, 0.9, 1],
  [9, 0.95, 1.05], [2, 0.45, 0.75, 1], [1, 0.85, 1.1], [7, 0.35, 0.65, 1], [3, 0.9, 0.95], [8, 0.5, 0.75, 1],
];

const look = (c: number, k: number, z: number, i: number, place: CSSProperties) =>
  ({
    backgroundImage: `url(${asset("img/toppings.webp")})`,
    backgroundPosition: `${((c % 4) / 3) * 100}% ${(Math.floor(c / 4) / 2) * 100}%`,
    opacity: 0.74 + z * 0.26,
    "--k": k,
    "--far": Math.round((z - 0.52) * 300),
    "--a": +((i * 2.4) % 6.28).toFixed(2),
    "--b": +(((i * 2.4) % 6.28) + (i % 2 ? -1 : 1) * (0.5 + z)).toFixed(2),
    ...place,
  }) as CSSProperties;

export function Toppings() {
  return (
    <div className="bits" aria-hidden="true">
      {FIRST.map((t, i) => (
        <i key={i} className="first" style={look(t.c, t.k, t.z, i, { left: `${t.x}%`, top: `${t.y}lvh` })} />
      ))}
      {REST.map(([c, z, k, right], i) => (
        <i key={`r${i}`} className={right ? "right" : "left"} style={look(c, k, z, i + 4, { top: `${(17 + (i * 82) / REST.length).toFixed(1)}%` })} />
      ))}
    </div>
  );
}
