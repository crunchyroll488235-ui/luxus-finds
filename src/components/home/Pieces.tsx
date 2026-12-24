"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { Product } from "@/data/catalogue";
import { useScrub } from "@/lib/motion";
import { Price } from "../Price";

/** Each tool stands in a different petal. Scroll moves petal and product at different speeds. */
export function Pieces({ products }: { products: Product[] }) {
  const root = useRef<HTMLElement>(null);
  useScrub(root, (p) => root.current?.style.setProperty("--p", String(p - 0.5)), { start: "top bottom", end: "bottom top", rest: 0.5 });
  return (
    <section ref={root} className="pieces" data-ground="white" aria-labelledby="pieces-title">
      <div className="wrap">
        <h2 id="pieces-title" className="t2">Three tools for three kinds of everywhere.</h2>
        <ul>
          {products.map((p, i) => (
            <li key={p.slug} data-n={i}>
              <Link href={`/products/${p.slug}`}>
                <span className="piecepic"><span className="petalbg" data-ground={["copper", "violet", "black"][i]} /><Image src={p.photos[0].src} alt={p.photos[0].alt} width={1200} height={1100} sizes="(max-width: 800px) 92vw, 50vw" /></span>
                <span className="piecetext"><h3 className="t2">{p.short}</h3><span className="lead">{p.line}</span><span className="piecebuy"><Price cents={p.priceCents} /><span className="link">Look closer</span></span></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
