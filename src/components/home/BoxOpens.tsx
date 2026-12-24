"use client";
import Image from "next/image";
import { useRef } from "react";
import { ease, span, useScrub } from "@/lib/motion";
import { BtnLink } from "../Btn";
import { Mark, Wordmark } from "../Mark";

/** The Hinge move. The page itself is the box lid: it swings up and the black interior is underneath. */
export function BoxOpens() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  useScrub(root, (p) => {
    const s = pin.current?.style;
    s?.setProperty("--lid", String(ease(span(p, 0.14, 0.62))));
    s?.setProperty("--rise", String(ease(span(p, 0.46, 0.86))));
  }, { rest: 1 });
  return (
    <section ref={root} className="opens tall" data-ground="black" aria-labelledby="opens-title">
      <div className="pin" ref={pin}>
        <div className="inside">
          <div className="insidetext"><h2 id="opens-title" className="t2">For the pets who make home feel like home.</h2><p className="lead">The words inside the lid. Under them: one roller, one detailer, one grooming glove.</p><BtnLink href="/products/pet-hair-control-kit">Open the kit</BtnLink></div>
          <Image className="insidekit" src="/img/pet-hair-control-kit-tools.webp" alt="Roller, detailer and grooming glove" width={1500} height={1200} sizes="(max-width: 900px) 100vw, 56vw" />
        </div>
        <div className="lid" data-ground="putty" aria-hidden="true">
          <div className="lidart"><Wordmark /><Mark line={6} /><i /><p className="lidcaps">Pet hair control kit</p><p className="lidsmall">Roller · Detailer · Grooming glove</p><p className="t4">Less fur. More cuddles.</p></div>
        </div>
      </div>
    </section>
  );
}
