"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { calm } from "@/lib/petals";

const places = [
  { img: "pet-hair-roller-on-couch", name: "Couches", tool: "Roller", href: "/collections/couches-and-beds" }, { img: "pet-hair-scraper-on-car-seat", name: "Car seats", tool: "Detailer", href: "/collections/cars-and-carpets" }, { img: "pet-hair-roller-on-pet-bed", name: "Beds", tool: "Roller", href: "/collections/couches-and-beds" },
  { img: "pet-hair-scraper-on-carpet", name: "Carpets", tool: "Detailer", href: "/collections/cars-and-carpets" }, { img: "pet-hair-roller-on-coat", name: "Clothes", tool: "Roller", href: "/collections/clothes-and-coats" },
];

export function Places() {
  const strip = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const move = (dir: number) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.6, behavior: calm() ? "auto" : "smooth" });
  return (
    <section className="places" data-ground="putty" aria-labelledby="places-title">
      <div className="wrap placeshead"><h2 id="places-title" className="t2">Couches, beds, car seats, carpets, clothes.</h2>
        <div className="arrows"><button type="button" onClick={() => move(-1)} aria-label="Back"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M39 12H3M13 2 3 12l10 10" /></svg></button><button type="button" onClick={() => move(1)} aria-label="Forward"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M1 12h36M27 2l10 10-10 10" /></svg></button></div></div>
      <ul ref={strip} className="strip" tabIndex={0} aria-label="Where to use each tool"
        onPointerDown={(e) => { if (e.pointerType === "mouse") { drag.current = { x: e.clientX, left: strip.current!.scrollLeft }; strip.current!.dataset.drag = ""; e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerMove={(e) => { if (drag.current) strip.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x); }}
        onPointerUp={() => { drag.current = null; delete strip.current!.dataset.drag; }} onPointerCancel={() => { drag.current = null; delete strip.current!.dataset.drag; }}>
        {places.map((p) => (
          <li key={p.img}><Image src={`/img/${p.img}.webp`} alt={`Illustration: the ${p.tool.toLowerCase()} on ${p.name.toLowerCase()}`} width={1100} height={830} sizes="(max-width: 700px) 82vw, 46vw" draggable={false} /><p><Link href={p.href} className="t3" draggable={false}>{p.name}</Link><span>{p.tool}</span></p></li>
        ))}
      </ul>
      <p className="wrap small">These scenes are illustrations. The films are 3D renderings of our products.</p>
    </section>
  );
}
