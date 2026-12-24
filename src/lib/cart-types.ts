import type { Product } from "@/data/catalogue";

export const MAX_QTY = 10;
export type CartLine = { slug: string; name: string; image: string; ground: string; priceCents: number; qty: number; stock: number };
export type CartView = { lines: CartLine[]; count: number; subtotalCents: number };
export const emptyCart: CartView = { lines: [], count: 0, subtotalCents: 0 };

export const lineFor = (p: Product, qty: number): CartLine => ({
  slug: p.slug, name: p.name, image: p.photos[0].src, ground: p.photos[0].ground, priceCents: p.priceCents, stock: p.stock, qty,
});
export const total = (lines: CartLine[]): CartView => ({
  lines,
  count: lines.reduce((n, l) => n + l.qty, 0),
  subtotalCents: lines.reduce((n, l) => n + l.qty * l.priceCents, 0),
});
export const clampQty = (qty: number, stock: number) => Math.max(0, Math.min(Math.trunc(qty), MAX_QTY, stock));
