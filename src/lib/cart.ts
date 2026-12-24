import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { getProducts } from "./products";
import { clampQty, emptyCart, lineFor, total, type CartView } from "./cart-types";

const COOKIE = "lf_cart";
const YEAR = 60 * 60 * 24 * 365;

export async function cartId() {
  const id = (await cookies()).get(COOKIE)?.value;
  return id && /^[0-9a-f-]{36}$/.test(id) ? id : undefined;
}

async function ensureCart() {
  const existing = await cartId();
  const id = existing ?? randomUUID();
  const client = await db();
  await client.execute({ sql: "INSERT INTO carts (id, updated_at) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET updated_at = excluded.updated_at", args: [id, Date.now()] });
  if (!existing) {
    (await cookies()).set(COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: YEAR, secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https") });
  }
  return id;
}

export async function readCart(id?: string): Promise<CartView> {
  id ??= await cartId();
  if (!id) return emptyCart;
  const rows = (await (await db()).execute({ sql: "SELECT slug, qty FROM cart_items WHERE cart_id = ? ORDER BY added_at", args: [id] })).rows;
  const products = new Map((await getProducts()).map((p) => [p.slug, p]));
  return total(
    rows.flatMap((r) => {
      const p = products.get(String(r.slug));
      const qty = p ? clampQty(Number(r.qty), p.stock) : 0;
      return p && qty > 0 ? [lineFor(p, qty)] : [];
    }),
  );
}

export async function changeCart(slug: string, qty: number, mode: "add" | "set"): Promise<CartView | null> {
  const product = (await getProducts()).find((p) => p.slug === slug);
  if (!product) return null;
  const id = await ensureCart();
  const client = await db();
  const tx = await client.transaction("write");
  try {
    const row = (await tx.execute({ sql: "SELECT qty FROM cart_items WHERE cart_id = ? AND slug = ?", args: [id, slug] })).rows[0];
    const next = clampQty(mode === "add" ? Number(row?.qty ?? 0) + qty : qty, product.stock);
    await tx.execute(
      next === 0
        ? { sql: "DELETE FROM cart_items WHERE cart_id = ? AND slug = ?", args: [id, slug] }
        : { sql: "INSERT INTO cart_items (cart_id, slug, qty, added_at) VALUES (?, ?, ?, ?) ON CONFLICT(cart_id, slug) DO UPDATE SET qty = excluded.qty", args: [id, slug, next, Date.now()] },
    );
    await tx.commit();
  } finally {
    tx.close();
  }
  return readCart(id);
}

export async function clearCart(id: string) {
  await (await db()).execute({ sql: "DELETE FROM cart_items WHERE cart_id = ?", args: [id] });
}
