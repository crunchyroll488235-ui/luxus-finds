"use client";
import { useRef, useState } from "react";

const films = {
  roller: { src: "/film/roller-film", title: "Meet the roller", say: "The roller film: hands turn the fabric drum, press a button to lift the lid, snap the handle into place, and show the open chamber. Captions read Roll, Open, Click, Empty. Music only, no speech." },
  box: { src: "/film/box-film", title: "Open the box", say: "The kit film: the box tilts into view, opens to a black interior with a copper butterfly, and the roller, detailer and glove appear. Music only, no speech." },
};

export function Film({ id }: { id: keyof typeof films }) {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const f = films[id];
  return (
    <figure className="film">
      <video ref={v} poster={`${f.src}.webp`} preload="none" playsInline controls={on} aria-label={f.say} onEnded={() => { setOn(false); v.current?.load(); }}>
        <source src={`${f.src}.webm`} type='video/webm; codecs="av01.0.08M.08, opus"' />
        <source src={`${f.src}.mp4`} type="video/mp4" />
      </video>
      {!on && <button type="button" className="play" onClick={() => { setOn(true); void v.current?.play(); }}><span>Play the film</span><small>{id === "roller" ? "15" : "11"} seconds, with sound</small></button>}
      <figcaption className="sr">{f.title}</figcaption>
    </figure>
  );
}
