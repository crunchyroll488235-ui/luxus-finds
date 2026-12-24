"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { bloomIn, calm } from "@/lib/petals";
import { span, useScrub, useVisible } from "@/lib/motion";
import { BtnLink } from "../Btn";
import { BUD, LOW, WING } from "@/lib/petals";

/** `cues` are the moments in each film where the set changes, so the type, its word and the header change with it. */
const slides = [
  { id: "roller", cues: [{ at: 0, ink: "light", ground: "black", word: 0 }, { at: 1.3, ink: "violet", ground: "putty", word: 0 }, { at: 3.34, ink: "dark", ground: "copper", word: 1 }, { at: 5.96, ink: "light", ground: "violet", word: 2 }, { at: 7.55, ink: "light", ground: "violet", word: 3 }], cta: ["See the roller", "/products/pet-hair-roller"], text: "Reusable pet hair removal tools for couches, cars and clothes. No sticky sheets, no refills." },
  { id: "box", cues: [{ at: 0, ink: "light", ground: "violet", word: 0 }, { at: 3.46, ink: "dark", ground: "copper", word: 0 }, { at: 5.18, ink: "light", ground: "black", word: 0 }, { at: 5.94, ink: "light", ground: "violet", word: 0 }, { at: 6.68, ink: "violet", ground: "putty", word: 0 }], cta: ["Shop the kit", "/products/pet-hair-control-kit"], text: "Roller, detailer and grooming glove. One box, three jobs." },
] as const;
const words = ["Click.", "Roll.", "Open.", "Empty."];

export function Billboard() {
  const root = useRef<HTMLElement>(null);
  const layers = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const videos = [useRef<HTMLVideoElement>(null), useRef<HTMLVideoElement>(null)];
  const bars = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)];
  const copy = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const [cue, setCue] = useState(0);
  const [turns, setTurns] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tall, setTall] = useState<boolean | null>(null);
  const live = useRef({ now: 0, paused: false, seen: true, cancel: () => {} });
  live.current.paused = paused;

  useEffect(() => {
    if (calm()) setPaused(true);
    const q = matchMedia("(max-aspect-ratio: 1/1)");
    const set = () => setTall(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  const play = useCallback((i: number) => { const v = videos[i].current; if (v && !live.current.paused && live.current.seen) v.play().catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback((i: number, cx = 0.5, cy = 0.5) => {
    const from = live.current.now;
    if (i === from) return;
    live.current.cancel();
    live.current.now = i;
    const next = layers[i].current!, old = layers[from].current!;
    old.style.zIndex = "1"; next.style.zIndex = "2";
    old.style.visibility = "visible"; old.style.clipPath = "none";
    const v = videos[i].current;
    if (v) { v.currentTime = 0; play(i); }
    setNow(i); setCue(0);
    live.current.cancel = bloomIn(next, { cx, cy, ms: 1250, done: () => { old.style.visibility = "hidden"; videos[from].current?.pause(); } });
  }, [play]); // eslint-disable-line react-hooks/exhaustive-deps

  // Film time drives the words, the ink colour and the progress petals.
  useEffect(() => {
    let raf = 0, last = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const i = live.current.now, v = videos[i].current;
      if (!v || !live.current.seen) return;
      const t = v.currentTime, c = slides[i].cues.findLastIndex((x) => t >= x.at);
      const key = i * 10 + c;
      if (key !== last) { if (i === 0) { const w = slides[0].cues[Math.max(0, c)].word; setTurns((n) => n + ((w - (n % words.length) + words.length) % words.length)); } last = key; setCue(Math.max(0, c)); }
      bars.forEach((b, j) => b.current?.style.setProperty("--p", String(j === i && v.duration ? t / v.duration : 0)));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (tall !== null) videos.forEach((r, i) => { r.current?.load(); if (i === live.current.now) play(i); }); }, [tall]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const v = videos[live.current.now].current; if (paused) v?.pause(); else play(live.current.now); }, [paused, play]); // eslint-disable-line react-hooks/exhaustive-deps
  useVisible(root, (seen) => { live.current.seen = seen; if (seen) play(live.current.now); else videos.forEach((v) => v.current?.pause()); });
  useScrub(root, (p) => { if (copy.current) { copy.current.style.transform = `translate3d(0, ${p * -16}vh, 0)`; copy.current.style.opacity = String(1 - span(p, 0.55, 0.95)); } }, { rest: 0, end: "bottom top" });

  // On a slide change the colours wait for the petals to reach the type.
  const [skin, setSkin] = useState<{ ink: string; ground: string }>(slides[0].cues[0]);
  const shownSlide = useRef(0);
  useEffect(() => {
    const next = slides[now].cues[cue];
    if (shownSlide.current === now || calm()) { shownSlide.current = now; setSkin(next); return; }
    const t = setTimeout(() => { shownSlide.current = now; setSkin(next); }, 620);
    return () => clearTimeout(t);
  }, [now, cue]);
  const { ink, ground } = skin;
  useEffect(() => { const h = document.getElementById("head"); h?.setAttribute("data-ink", ink); return () => h?.removeAttribute("data-ink"); }, [ink]);

  return (
    <section ref={root} className="bill" data-billboard data-ink={ink} data-slide={now} aria-roledescription="carousel" aria-label="Luxus Finds films"
      onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") go(1 - now); }}>
      <div className="billstage">
        {slides.map((s, i) => (
          <div ref={layers[i]} className="billfilm" key={s.id} style={{ zIndex: i ? 1 : 2, visibility: i ? "hidden" : "visible" }} aria-hidden="true">
            <picture><source media="(max-aspect-ratio: 1/1)" srcSet={`/film/ad-${s.id}-tall.webp`} /><img src={`/film/ad-${s.id}-wide.webp`} alt="" width={1920} height={1080} fetchPriority={i ? "low" : "high"} loading={i ? "lazy" : "eager"} /></picture>
            {tall !== null && (
              <video ref={videos[i]} muted playsInline preload={i ? "metadata" : "auto"} onPlaying={(e) => { e.currentTarget.dataset.live = ""; }} onEnded={() => go(1 - i)}>
                <source src={`/film/ad-${s.id}-${tall ? "tall" : "wide"}.webm`} type='video/webm; codecs="av01.0.08M.08"' />
                <source src={`/film/ad-${s.id}-${tall ? "tall" : "wide"}.mp4`} type="video/mp4" />
              </video>
            )}
          </div>
        ))}
        <div ref={copy} className="billcopy">
          <div className="billtext" data-for="roller" data-on={now === 0 || undefined} aria-hidden={now !== 0}>
            <p className="drum t1" aria-label="Click. Roll. Open. Empty." role="img"><span className="cyl" style={{ "--turn": turns } as CSSProperties}>{words.map((w, i) => <b key={w} style={{ "--i": i } as CSSProperties}>{w}</b>)}</span></p>
            <h1 className="lead">{slides[0].text}</h1>
            <BtnLink href={slides[0].cta[1]} tone="dark" tabIndex={now === 0 ? 0 : -1}>{slides[0].cta[0]}</BtnLink>
          </div>
          <div className="billtext" data-for="box" data-on={now === 1 || undefined} aria-hidden={now !== 1}>
            <p className="t1 rise"><span><i>Less fur.</i></span><span><i>More cuddles.</i></span></p>
            <p className="lead">{slides[1].text}</p>
            <BtnLink href={slides[1].cta[1]} tone="dark" tabIndex={now === 1 ? 0 : -1}>{slides[1].cta[0]}</BtnLink>
          </div>
        </div>
        <div className="billnav" style={{ backgroundColor: `var(--${ground})` }}>
          {slides.map((s, i) => (
            <button type="button" key={s.id} aria-label={`Film ${i + 1}: ${i ? "the kit" : "the roller"}`} aria-current={now === i || undefined}
              onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); go(i, (b.left + b.width / 2) / innerWidth, (b.top + b.height / 2) / innerHeight); }}>
              <span ref={bars[i]} className="petalbar">
                <svg viewBox="130 245 761 711" aria-hidden="true"><path d={BUD} /><path d={WING} /><path d={WING} transform="matrix(-1 0 0 1 1021 0)" /><path d={LOW} /><path d={LOW} transform="matrix(-1 0 0 1 1025 0)" /></svg>
                <svg viewBox="130 245 761 711" aria-hidden="true"><path d={BUD} /><path d={WING} /><path d={WING} transform="matrix(-1 0 0 1 1021 0)" /><path d={LOW} /><path d={LOW} transform="matrix(-1 0 0 1 1025 0)" /></svg>
              </span>
            </button>
          ))}
          <button type="button" className="hold" onClick={() => setPaused((p) => !p)}>{paused ? "Play" : "Pause"}</button>
        </div>
      </div>
    </section>
  );
}
