import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/catalogue";
import { AddToCart } from "../AddToCart";
import { Price } from "../Price";

export function BuyKit({ kit }: { kit: Product }) {
  return (
    <section className="buykit" data-ground="copper" aria-labelledby="buy-title">
      <div className="wrap">
        <Link href={`/products/${kit.slug}`} className="buypic" tabIndex={-1} aria-hidden="true"><span className="petalbg" /><Image src="/img/pet-hair-control-kit-box.webp" alt="" width={1184} height={1134} sizes="(max-width: 900px) 90vw, 46vw" /></Link>
        <div className="buytext">
          <h2 id="buy-title" className="t2">{kit.name}</h2>
          <ul>{["1 self-cleaning pet hair roller", "1 detailing scraper", "1 grooming glove"].map((x) => <li key={x}>{x}</li>)}</ul>
          <Price cents={kit.priceCents} big />
          <AddToCart slug={kit.slug} name={kit.name} stock={kit.stock} tone="dark" priceCents={kit.priceCents} />
          <Link href={`/products/${kit.slug}`} className="link">Everything about the kit</Link>
        </div>
      </div>
    </section>
  );
}
