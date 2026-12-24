"use client";
import Link from "next/link";
import { money } from "@/lib/money";
import { store } from "@/data/store";
import { useCart } from "./CartProvider";
import { Qty } from "./Qty";
import { Bud } from "./Mark";
import { BtnLink } from "./Btn";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { cart, setQty } = useCart();
  return (
    <ul className="lines">
      {cart.lines.map((l) => (
        <li className="line" key={l.slug}>
          <Link href={`/products/${l.slug}`} className="thumb" data-ground={l.ground} tabIndex={-1} aria-hidden="true" onClick={onNavigate}><img src={l.image} alt="" loading="lazy" /></Link>
          <Link href={`/products/${l.slug}`} className="t4" onClick={onNavigate}>{l.name}</Link>
          <span className="price">{money(l.priceCents * l.qty)}</span>
          <div className="row">
            <Qty value={l.qty} stock={l.stock} name={l.name} onChange={(n) => setQty(l.slug, n)} />
            <button type="button" onClick={() => setQty(l.slug, 0)}>Remove<span className="sr"> {l.name}</span></button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Subtotal() {
  const { cart } = useCart();
  return (
    <>
      <div className="sum"><span>Subtotal</span><strong className="price">{money(cart.subtotalCents)}</strong></div>
      <p className="small">{store.pricesConfirmed ? "Shipping is added at checkout." : "Sample prices. Shipping is not set yet."}</p>
    </>
  );
}

export function EmptyCart({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="emptycart">
      <Bud filled={0} />
      <p className="t3">Nothing in here yet.</p>
      <BtnLink href="/shop" onClick={onNavigate}>See the shop</BtnLink>
    </div>
  );
}
