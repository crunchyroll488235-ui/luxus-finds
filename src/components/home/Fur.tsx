"use client";
import { useEffect, useRef } from "react";
import { calm } from "@/lib/petals";
import { ease, span, useScrub, useVisible } from "@/lib/motion";

type Hair = { x: number; y: number; a: number; l: number; b: number; c: number };
const shades: [string, number][] = [["#f6ecdd", 1.5], ["#e2c39a", 1.3], ["#c39a6a", 1.4], ["#fffaf0", 1], ["#8f6a49", 1.2]];

function grow(w: number, h: number): Hair[] {
  let seed = 11;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out: Hair[] = [];
  const loose = Math.min(1300, Math.round((w * h) / 950));
  for (let i = 0; i < loose; i++) out.push({ x: r() * w, y: r() * h, a: r() * 6.28, l: 34 + r() * 120, b: (r() - 0.5) * 2, c: (r() * 5) | 0 });
  const tufts = Math.round(12 + w / 95);
  for (let t = 0; t < tufts; t++) {
    const cx = r() * w, cy = r() * h, dir = r() * 6.28, size = 40 + r() * 70;
    for (let i = 0; i < 34; i++) out.push({ x: cx + (r() - 0.5) * size, y: cy + (r() - 0.5) * size, a: dir + (r() - 0.5) * 1.5, l: 50 + r() * 110, b: 0.7 + (r() - 0.5) * 1.6, c: (r() * 4) | 0 });
  }
  return out;
}

/** The Roll move. The headline starts under pet hair and the scroll rolls it clean. An illustration, never a product test. */
export function Fur() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const roller = useRef<HTMLImageElement>(null);
  const after = useRef<HTMLDivElement>(null);
  const s = useRef({ hairs: [] as Hair[], w: 0, h: 0, d: 1, p: 0, up: false });

  const draw = (p: number) => {
    const v = s.current, c = canvas.current, g = c?.getContext("2d");
    if (!g || !v.w) return;
    v.p = p;
    const roll = span(p, 0.06, 0.82), long = v.up ? v.h : v.w;
    const front = v.up ? long * 1.12 - roll * long * 1.75 : -long * 0.12 + roll * (long * 1.12 + v.h * 1.08);
    g.setTransform(v.d, 0, 0, v.d, 0, 0);
    g.clearRect(0, 0, v.w, v.h);
    const paths = shades.map(() => new Path2D());
    const reach = 130;
    for (const q of v.hairs) {
      const ahead = v.up ? front - q.y : q.x - front;
      if (ahead < 0) continue;
      const pull = ahead < reach ? (1 - ahead / reach) ** 2 : 0;
      const toward = v.up ? Math.PI / 2 : Math.PI;
      let turn = ((toward - q.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const a = q.a + turn * pull * 0.8, x = q.x - (v.up ? 0 : pull * 46), y = q.y + (v.up ? pull * 46 : 0);
      const path = paths[q.c];
      path.moveTo(x - Math.cos(a) * q.l * 0.5, y - Math.sin(a) * q.l * 0.5);
      path.quadraticCurveTo(x + Math.cos(a + 1.57) * q.b * q.l * 0.3, y + Math.sin(a + 1.57) * q.b * q.l * 0.3, x + Math.cos(a) * q.l * 0.5, y + Math.sin(a) * q.l * 0.5);
    }
    g.lineCap = "round";
    paths.forEach((path, i) => { g.strokeStyle = shades[i][0]; g.lineWidth = shades[i][1]; g.stroke(path); });
    if (roller.current) roller.current.style.transform = v.up ? `translate3d(-50%, ${front}px, 0) translateY(-10%)` : `translate3d(${front}px, -50%, 0) translateX(-82%) rotate(90deg)`;
    if (after.current) { const t = ease(span(p, 0.7, 0.9)); after.current.style.clipPath = `inset(0 0 ${(1 - t) * 100}% 0)`; after.current.style.transform = `translateY(${(1 - t) * -24}px)`; }
  };

  // Hair is only grown when the section is about to be seen.
  const near = useRef(false);
  const measure = useRef(() => {});
  useVisible(root, (seen) => { if (seen && !near.current) { near.current = true; measure.current(); } }, "900px 0px");
  useEffect(() => {
    const c = canvas.current!;
    const size = () => {
      if (!near.current) return;
      const w = c.clientWidth, h = c.clientHeight, v = s.current;
      if (!w || (Math.abs(w - v.w) < 2 && Math.abs(h - v.h) < 120 && v.hairs.length)) return;
      Object.assign(v, { w, h, d: Math.min(1.5, devicePixelRatio || 1), up: h > w, hairs: grow(w, h) });
      c.width = w * v.d; c.height = h * v.d;
      draw(calm() ? 1 : v.p);
    };
    measure.current = size;
    const ro = new ResizeObserver(size);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);
  useScrub(root, draw, { rest: 1 });

  return (
    <section ref={root} className="fur tall" data-ground="violet" aria-labelledby="fur-title">
      <div className="pin">
        <div className="furtext"><h2 id="fur-title" className="t1">No sticky sheets. <br />No refills.</h2><div ref={after}><p className="t3">Just roll, open, and empty.</p></div></div>
        <canvas ref={canvas} aria-hidden="true" />
        <img ref={roller} src="/img/self-cleaning-pet-hair-roller.webp" alt="" className="furroller" loading="lazy" decoding="async" width={1300} height={1225} />
      </div>
    </section>
  );
}
