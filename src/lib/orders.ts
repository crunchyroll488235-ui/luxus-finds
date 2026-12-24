import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import Stripe from "stripe";
import { readyForLivePayments, store } from "@/data/store";
import { cartId, clearCart, readCart } from "./cart";
import { db } from "./db";
import type { CheckoutDetails } from "./validate";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Live payments need Stripe keys and confirmed prices, shipping and support address. */
export const paymentMode = (): "live" | "test" => (process.env.STRIPE_SECRET_KEY && readyForLivePayments() ? "live" : "test");

export const stripe = () => new Stripe(process.env.STRIPE_SECRET_KEY!);

export type Order = {
  id: string; number: string; status: "test" | "awaiting_payment" | "paid"; email: string; name: string;
  address: CheckoutDetails["address"]; subtotalCents: number; shippingCents: number | null; createdAt: number;
  items: { slug: string; name: string; priceCents: number; qty: number }[];
};

export async function placeOrder(details: CheckoutDetails): Promise<{ url: string } | { error: string }> {
  const cart = await cartId();
  const view = await readCart(cart);
  if (!cart || view.count === 0) return { error: "Your cart is empty." };

  const mode = paymentMode();
  const id = randomUUID();
  const number = `LF-${Date.now().toString(36).toUpperCase().slice(-5)}${randomInt(100, 999)}`;
  const client = await db();
  await client.batch(
    [
      {
        sql: "INSERT INTO orders (id, number, status, email, name, address, subtotal_cents, shipping_cents, currency, cart_id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        args: [id, number, mode === "live" ? "awaiting_payment" : "test", details.email, details.name, JSON.stringify(details.address), view.subtotalCents, store.shippingCents, store.currency, cart, Date.now()],
      },
      ...view.lines.map((l) => ({ sql: "INSERT INTO order_items (order_id, slug, name, price_cents, qty) VALUES (?,?,?,?,?)", args: [id, l.slug, l.name, l.priceCents, l.qty] })),
    ],
    "write",
  );

  if (mode === "test") {
    await clearCart(cart);
    return { url: `/order/${id}` };
  }

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: details.email,
    client_reference_id: id,
    metadata: { order_id: id },
    line_items: view.lines.map((l) => ({
      quantity: l.qty,
      price_data: { currency: store.currency.toLowerCase(), unit_amount: l.priceCents, product_data: { name: l.name, images: [`${siteUrl()}${l.image}`] } },
    })),
    shipping_options: [{ shipping_rate_data: { type: "fixed_amount", display_name: "Standard shipping", fixed_amount: { amount: store.shippingCents ?? 0, currency: store.currency.toLowerCase() } } }],
    success_url: `${siteUrl()}/order/${id}`,
    cancel_url: `${siteUrl()}/checkout`,
  });
  await client.execute({ sql: "UPDATE orders SET stripe_session = ? WHERE id = ?", args: [session.id, id] });
  return { url: session.url! };
}

/** Called by the Stripe webhook. Safe to run twice: only the first call changes anything. */
export async function markPaid(orderId: string) {
  const tx = await (await db()).transaction("write");
  let cart: string | null = null;
  try {
    const done = await tx.execute({ sql: "UPDATE orders SET status = 'paid' WHERE id = ? AND status = 'awaiting_payment' RETURNING cart_id", args: [orderId] });
    if (done.rows.length) {
      cart = done.rows[0].cart_id as string | null;
      await tx.execute({ sql: "UPDATE products SET stock = MAX(0, stock - (SELECT qty FROM order_items WHERE order_id = ?1 AND slug = products.slug)) WHERE slug IN (SELECT slug FROM order_items WHERE order_id = ?1)", args: [orderId] });
    }
    await tx.commit();
  } finally {
    tx.close();
  }
  if (cart) await clearCart(cart);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const client = await db();
  const o = (await client.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] })).rows[0];
  if (!o) return null;
  const items = (await client.execute({ sql: "SELECT slug, name, price_cents, qty FROM order_items WHERE order_id = ?", args: [id] })).rows;
  return {
    id, number: String(o.number), status: o.status as Order["status"], email: String(o.email), name: String(o.name), address: JSON.parse(String(o.address)),
    subtotalCents: Number(o.subtotal_cents), shippingCents: o.shipping_cents === null ? null : Number(o.shipping_cents), createdAt: Number(o.created_at),
    items: items.map((i) => ({ slug: String(i.slug), name: String(i.name), priceCents: Number(i.price_cents), qty: Number(i.qty) })),
  };
}
