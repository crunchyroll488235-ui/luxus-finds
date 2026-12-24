"use client";
import { useEffect, useRef } from "react";
import { calm, petalClip } from "@/lib/petals";
import { ease, span, useScrub, useVisible } from "@/lib/motion";

const COUNT = 49; // 0-13 drum turning, 14-43 lid opening, 44-48 open with the handle on
const src = (i: number) => `/img/seq/${String(i).padStart(2, "0")}.webp`;
/** A tiny dark copy of a frame. Scaled back up it reads as a soft shadow, at a fraction of the cost of a blur filter. */
function shadowOf(img: ImageBitmap) {
  const c = document.createElement("canvas");
  c.width = 60; c.height = 75;
  const g = c.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, 0, 0, 60, 75);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "rgba(16, 12, 20, .3)";
  g.fillRect(0, 0, 60, 75);
  return c;
}
type Frame = { img: ImageBitmap; shade: HTMLCanvasElement };
const steps = [
  { title: "Push. Pull.", text: "Bristles that work in both directions pass the hair to a chamber behind the drum." },
  { title: "Press.", text: "One button, and the smoked lid swings up. Your first time, the handle is waiting inside." },
  { title: "Tip it out.", text: "Empty the chamber, close the lid, carry on. Nothing to peel, nothing to rebuy." },
];

/** Real footage of the roller, cut out frame by frame and played by the scroll. */
export function RollStory() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const violet = useRef<HTMLDivElement>(null);
  const black = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLOListElement>(null);
  const frames = useRef<(Frame | undefined)[]>([]);
  const started = useRef(false);
  const last = useRef(0);
  const clips = useRef<ReturnType<typeof petalClip>[]>([]);

  const nearest = (i: number) => { for (let d = 0; d < COUNT; d++) { const a = frames.current[i - d], b = frames.current[i + d]; if (a) return a; if (b) return b; } };

  const draw = (p: number) => {
    last.current = p;
    const c = canvas.current, g = c?.getContext("2d");
    if (!c || !g) return;
    // which frame, and how far it is pushed out of the bottom of the picture
    let frame: number, off = 0;
    if (p < 0.33) { frame = Math.round(Math.abs(((span(p, 0.02, 0.3) * 3) % 2) - 1) * 13); off = Math.max(1 - ease(span(p, -0.05, 0.05)), ease(span(p, 0.28, 0.33))); }
    else if (p < 0.7) { frame = 14 + Math.round(span(p, 0.41, 0.6) * 29); off = 1 - ease(span(p, 0.33, 0.39)); }
    else { frame = 44 + Math.round(span(p, 0.72, 0.96) * 4); }
    const shot = nearest(frame);
    g.clearRect(0, 0, c.width, c.height);
    if (shot) {
      const y = off * c.height * 0.9;
      g.drawImage(shot.shade, 22, y + 40, c.width, c.height);
      g.drawImage(shot.img, 0, y, c.width, c.height);
    }
    const wide = innerWidth > 900, cx = wide ? 0.3 : 0.5, cy = wide ? 0.5 : 0.62;
    clips.current[0]?.set(span(p, 0.27, 0.42), cx, cy);
    clips.current[1]?.set(span(p, 0.62, 0.77), cx, cy);
    const now = p < 0.375 ? 0 : p < 0.725 ? 1 : 2;
    root.current!.dataset.step = String(now);
    text.current?.querySelectorAll<HTMLElement>("li").forEach((li, i) => li.style.setProperty("--turn", String(i - now)));
    if (note.current) note.current.style.setProperty("--show", String(span(p, 0.57, 0.6) * (1 - span(p, 0.65, 0.68))));
  };

  useEffect(() => {
    clips.current = [petalClip(violet.current!), petalClip(black.current!)];
    draw(calm() ? 0.62 : last.current);
    const held = frames.current;
    return () => { clips.current.forEach((c) => c.remove()); held.forEach((f) => f?.img.close()); held.length = 0; };
  }, []);
  useVisible(root, (near) => {
    if (!near || started.current) return;
    started.current = true;
    // Frames are decoded before they are needed, six at a time. Phones get fewer and smaller ones.
    const phone = innerWidth < 700;
    if (phone && canvas.current) { canvas.current.width = 560; canvas.current.height = 700; }
    const todo = Array.from({ length: COUNT }, (_, i) => i).filter((i) => !phone || i % 2 === 0);
    const load = async () => {
      for (let i; (i = todo.shift()) !== undefined; ) {
        try {
          const blob = await (await fetch(src(i))).blob();
          const img = await createImageBitmap(blob, phone ? { resizeWidth: 560, resizeHeight: 700, resizeQuality: "high" } : undefined);
          if (!root.current) return img.close();
          frames.current[i] = { img, shade: shadowOf(img) };
          if (i < 2 || i % 8 === 0) draw(last.current);
        } catch { /* a missing frame is covered by its neighbour */ }
      }
    };
    void Promise.all(Array.from({ length: 6 }, load)).then(() => root.current && draw(last.current));
  }, "1400px 0px");
  useScrub(root, draw, { rest: 0.62 });

  return (
    <section ref={root} className="story tall" data-ground="copper" data-step="0" aria-labelledby="story-title">
      <div className="pin">
        <h2 id="story-title" className="sr">How the roller works</h2>
        <div ref={violet} className="fillin" data-ground="violet" /><div ref={black} className="fillin" data-ground="black" />
        <div className="storypic"><canvas ref={canvas} width={720} height={900} role="img" aria-label="Hands turning the roller's fabric drum, then pressing the button so the lid lifts to show the handle inside" />
          <div ref={note} className="callout"><i /><span>The handle travels inside</span></div></div>
        <ol ref={text} className="storytext">{steps.map((s, i) => <li key={s.title} data-i={i}><h3 className="t1">{s.title}</h3><p className="lead">{s.text}</p></li>)}</ol>
      </div>
    </section>
  );
}
