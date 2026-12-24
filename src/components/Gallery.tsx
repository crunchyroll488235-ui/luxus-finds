"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/data/catalogue";
import { bloomIn } from "@/lib/petals";

export function Gallery({ photos, name }: { photos: Photo[]; name: string }) {
  const [now, setNow] = useState(0);
  const [under, setUnder] = useState<number | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const from = useRef<[number, number]>([0.5, 0.5]);
  const swipe = useRef<number | null>(null);

  function show(i: number, el?: HTMLElement) {
    if (i === now) return;
    const s = stage.current!.getBoundingClientRect();
    const b = el?.getBoundingClientRect();
    from.current = b ? [Math.min(1, Math.max(0, (b.left + b.width / 2 - s.left) / s.width)), Math.min(1, Math.max(0, (b.top + b.height / 2 - s.top) / s.height))] : [0.5, 0.5];
    setUnder(now);
    setNow(i);
  }
  useEffect(() => {
    if (under === null) return;
    return bloomIn(top.current!, { cx: from.current[0], cy: from.current[1], ms: 900, done: () => setUnder(null) });
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  const view = (p: Photo, first: boolean) => (
    <div className="shot" data-ground={p.ground} data-kind={p.kind}>
      <Image src={p.src} alt={p.alt} width={1300} height={1300} sizes="(max-width: 900px) 100vw, 56vw" preload={first} fetchPriority={first ? "high" : undefined} />
      {p.note && <span className="shotnote">{p.note}</span>}
    </div>
  );
  return (
    <div className="gallery" role="group" aria-label={`Pictures of ${name}`}>
      <div className="stage" ref={stage}
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => { const d = e.clientX - (swipe.current ?? e.clientX); swipe.current = null; if (Math.abs(d) > 45) show((now + (d < 0 ? 1 : -1) + photos.length) % photos.length); }}>
        {under !== null && <div aria-hidden="true">{view(photos[under], false)}</div>}
        <div ref={top} key={now}>{view(photos[now], now === 0)}</div>
      </div>
      <div className="thumbs">
        {photos.map((p, i) => (
          <button type="button" key={p.src} className="thumb" data-ground={p.ground} data-kind={p.kind} aria-pressed={i === now} aria-label={`Picture ${i + 1}: ${p.alt}`} onClick={(e) => show(i, e.currentTarget)}>
            <Image src={p.src} alt="" width={160} height={160} sizes="110px" />
          </button>
        ))}
      </div>
    </div>
  );
}
