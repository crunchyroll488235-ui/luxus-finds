import "server-only";
import { cache } from "react";
import { catalogue, type Product } from "@/data/catalogue";
import { db } from "./db";

/** Catalogue copy joined with the live price and stock from the database. */
export const getProducts = cache(async (): Promise<Product[]> => {
  const rows = (await (await db()).execute("SELECT slug, price_cents, stock FROM products WHERE active = 1")).rows;
  const live = new Map(rows.map((r) => [String(r.slug), r]));
  return catalogue
    .filter((p) => live.has(p.slug))
    .map((p) => ({ ...p, priceCents: Number(live.get(p.slug)!.price_cents), stock: Number(live.get(p.slug)!.stock) }))
    .sort((a, b) => a.featured - b.featured);
});

export const getProduct = async (slug: string) => (await getProducts()).find((p) => p.slug === slug);
