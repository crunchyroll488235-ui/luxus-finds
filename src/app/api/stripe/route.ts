import { NextResponse } from "next/server";
import { markPaid, stripe } from "@/lib/orders";

/** Point a Stripe webhook for `checkout.session.completed` at /api/stripe. */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!process.env.STRIPE_SECRET_KEY || !secret || !signature) return NextResponse.json({ error: "Not configured" }, { status: 400 });
  let event;
  try {
    event = await stripe().webhooks.constructEventAsync(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    if (s.payment_status === "paid" && s.metadata?.order_id) await markPaid(s.metadata.order_id);
  }
  return NextResponse.json({ received: true });
}
