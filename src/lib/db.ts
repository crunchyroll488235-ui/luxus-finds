import "server-only";
import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { catalogue } from "@/data/catalogue";

const schema = [
  `CREATE TABLE IF NOT EXISTS products (slug TEXT PRIMARY KEY, price_cents INTEGER NOT NULL, stock INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS carts (id TEXT PRIMARY KEY, updated_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS cart_items (cart_id TEXT NOT NULL REFERENCES carts(id) ON DELETE CASCADE, slug TEXT NOT NULL REFERENCES products(slug), qty INTEGER NOT NULL CHECK (qty > 0), added_at INTEGER NOT NULL, PRIMARY KEY (cart_id, slug))`,
  `CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, number TEXT NOT NULL UNIQUE, status TEXT NOT NULL CHECK (status IN ('test','awaiting_payment','paid')), email TEXT NOT NULL, name TEXT NOT NULL, address TEXT NOT NULL, subtotal_cents INTEGER NOT NULL, shipping_cents INTEGER, currency TEXT NOT NULL, cart_id TEXT, stripe_session TEXT, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS order_items (order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE, slug TEXT NOT NULL, name TEXT NOT NULL, price_cents INTEGER NOT NULL, qty INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, topic TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL)`,
];

function address() {
  if (process.env.DATABASE_URL) return { url: process.env.DATABASE_URL, authToken: process.env.DATABASE_AUTH_TOKEN || undefined };
  // Serverless hosts only allow writing to /tmp. Fine for a preview, wrong for a live shop.
  if (process.env.VERCEL) return { url: "file:/tmp/luxus.db" };
  const dir = path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  return { url: `file:${path.join(dir, "luxus.db")}` };
}

/** Old product address on the left, new one on the right. Stock, price and saved carts move with it. */
const renamed = [["detailer", "pet-hair-detailing-scraper"], ["grooming-glove", "pet-grooming-glove"]];

async function open(): Promise<Client> {
  const client = createClient(address());
  await client.batch(schema, "write");
  await client.batch(renamed.flatMap(([from, to]) => [
    { sql: "INSERT INTO products (slug, price_cents, stock, active) SELECT ?, price_cents, stock, active FROM products WHERE slug = ? ON CONFLICT(slug) DO NOTHING", args: [to, from] },
    { sql: "UPDATE OR IGNORE cart_items SET slug = ? WHERE slug = ?", args: [to, from] },
    { sql: "DELETE FROM cart_items WHERE slug = ?", args: [from] },
    { sql: "DELETE FROM products WHERE slug = ?", args: [from] },
  ]), "write");
  // New products are added from the catalogue. Prices and stock already in the database win.
  await client.batch(
    catalogue.map((p) => ({ sql: `INSERT INTO products (slug, price_cents, stock) VALUES (?, ?, ?) ON CONFLICT(slug) DO NOTHING`, args: [p.slug, p.priceCents, p.stock] })),
    "write",
  );
  return client;
}

const holder = globalThis as unknown as { __db?: Promise<Client> };
export const db = () => (holder.__db ??= open().catch((e) => { holder.__db = undefined; throw e; }));
