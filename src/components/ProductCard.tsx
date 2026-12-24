import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/catalogue";
import { Price } from "./Price";

/** Product stands in one petal of the logo. On hover the petal turns and the product lifts out of it. */
export function ProductCard({ p, priority, why, as: Name = "h2" }: { p: Product; priority?: boolean; why?: string; as?: "h2" | "h3" }) {
  const [a] = p.photos;
  return (
    <article className="card" data-slug={p.slug}>
      <Link href={`/products/${p.slug}`}>
        <span className="stagebox">
          <span className="petalbg" data-ground={a.ground} />
          <Image src={a.src} alt={a.alt} width={1200} height={1200} sizes="(max-width: 700px) 90vw, 45vw" preload={priority} fetchPriority={priority ? "high" : undefined} />
        </span>
        <span className="cardtext">
          <Name className="t3">{p.name}</Name>
          <span>{why ?? p.line}</span>
          {p.stock > 0 ? <Price cents={p.priceCents} /> : <span>Sold out</span>}
        </span>
      </Link>
    </article>
  );
}
