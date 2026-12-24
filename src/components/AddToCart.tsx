"use client";
import { useState } from "react";
import { track } from "@/lib/track";
import { useCart } from "./CartProvider";
import { Btn } from "./Btn";
import { Qty } from "./Qty";

export function AddToCart({ slug, name, stock, priceCents, tone }: { slug: string; name: string; stock: number; priceCents: number; tone?: "light" | "dark" }) {
  const { add, setOpen, error } = useCart();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  if (stock <= 0) return <p className="notice">Sold out for now. Join the email list below and we'll tell you when it's back.</p>;
  return (
    <div className="buy">
      <Qty value={qty} stock={stock} name={name} onChange={setQty} />
      <Btn tone={tone} disabled={busy} onClick={async () => { setBusy(true); const ok = await add(slug, qty); setBusy(false); if (ok) { track("add_to_cart", [{ slug, name, qty, priceCents }]); setQty(1); setOpen(true); } }}>Add to cart</Btn>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}
