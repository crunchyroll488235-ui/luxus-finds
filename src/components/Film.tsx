"use client";
import { useEffect, useRef, useState } from "react";
import { films, type FilmId } from "@/data/films";

export function Film({ id }: { id: FilmId }) {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [shape, setShape] = useState<"wide" | "tall">("wide");
  useEffect(() => {
    const q = matchMedia("(max-aspect-ratio: 4/5)");
    const set = () => setShape(q.matches ? "tall" : "wide");
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);
  const src = `/film/film-${id}-${shape}`;
  return (
    <figure>
      <div className="film">
      <video key={shape} ref={v} poster={`${src}.webp`} preload="none" playsInline controls={on} aria-label={films[id].say} onEnded={() => { setOn(false); v.current?.load(); }}>
        <source src={`${src}.webm`} type='video/webm; codecs="av01.0.08M.08, opus"' />
        <source src={`${src}.mp4`} type="video/mp4" />
      </video>
      {!on && <button type="button" className="play" onClick={() => { setOn(true); void v.current?.play(); }}><span>Play the film</span><small>{films[id].seconds} seconds, with sound</small></button>}
      </div>
      <figcaption className="small filmnote"><strong>{films[id].name}.</strong> {films[id].say} 3D rendering, modeled on the real product.</figcaption>
    </figure>
  );
}
