import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Purchase } from "@/components/Analytics";
import { BtnLink } from "@/components/Btn";
import { Mark } from "@/components/Mark";
import { money } from "@/lib/money";
import { getOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };
const says = {
  test: ["Test order saved.", "Everything worked. This was a test, so nothing was charged and nothing will ship."],
  awaiting_payment: ["Thank you.", "We're waiting for the payment to be confirmed. This usually takes a few seconds. Refresh to check."],
  paid: ["Thank you.", "Your payment went through and your order is in."],
} as const;

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const o = await getOrder((await params).id);
  if (!o) notFound();
  const [title, text] = says[o.status];
  return (
    <div className="cartpage wrap order">
      {o.status === "paid" && <Purchase number={o.number} shippingCents={o.shippingCents ?? 0} items={o.items} />}
      <Mark className="ordermark" />
      <h1 className="t1">{title}</h1>
      <p className="lead">{text}</p>
      <div className="split">
        <div>
          <h2 className="t3">Order {o.number}</h2>
          <ul className="mini">{o.items.map((i) => <li key={i.slug}><span>{i.qty} × {i.name}</span><span className="price">{money(i.qty * i.priceCents)}</span></li>)}</ul>
          <div className="sum"><span>Shipping</span><span>{o.shippingCents === null ? "Not set yet" : money(o.shippingCents)}</span></div>
          <div className="sum"><span>{o.shippingCents === null ? "Subtotal" : "Total"}</span><strong className="price">{money(o.subtotalCents + (o.shippingCents ?? 0))}</strong></div>
        </div>
        <aside data-ground="violet"><h2 className="t3">Going to</h2><p>{o.name}<br />{o.address.line1}<br />{o.address.line2 && <>{o.address.line2}<br /></>}{o.address.city}, {o.address.state} {o.address.zip}<br />{o.address.country}</p><BtnLink href="/shop">Back to the shop</BtnLink></aside>
      </div>
    </div>
  );
}
