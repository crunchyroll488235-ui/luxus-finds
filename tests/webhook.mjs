/* Proves that a signed Stripe event marks an order paid once, lowers stock and empties the cart.
   Run after npm run build: node tests/webhook.mjs. Uses its own temporary database and made-up keys. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createClient } from "@libsql/client";
import Stripe from "stripe";

const url = `file:${mkdtempSync(path.join(tmpdir(), "luxus-"))}/test.db`, port = 3177, secret = "whsec_test", base = `http://localhost:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env: { ...process.env, DATABASE_URL: url, STRIPE_SECRET_KEY: "sk_test_placeholder", STRIPE_WEBHOOK_SECRET: secret }, stdio: "ignore" });
try {
  for (let i = 0; i < 60; i++) { if (await fetch(base + "/api/cart").then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 200)); }
  const cart = await fetch(base + "/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: "pet-hair-detailing-scraper", qty: 3, mode: "add" }) });
  const cookie = cart.headers.get("set-cookie").split(";")[0], cartId = cookie.split("=")[1], db = createClient({ url }), id = crypto.randomUUID();
  await db.batch([
    { sql: "INSERT INTO orders (id, number, status, email, name, address, subtotal_cents, shipping_cents, currency, cart_id, created_at) VALUES (?,?,'awaiting_payment','t@example.com','T','{}',4200,500,'USD',?,1)", args: [id, "LF-TEST", cartId] },
    { sql: "INSERT INTO order_items VALUES (?,?,?,?,?)", args: [id, "pet-hair-detailing-scraper", "Pet Hair Detailing Scraper", 1400, 3] },
  ], "write");
  const payload = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed", data: { object: { id: "cs_1", object: "checkout.session", payment_status: "paid", metadata: { order_id: id } } } });
  const send = (signature) => fetch(base + "/api/stripe", { method: "POST", body: payload, headers: { "stripe-signature": signature } }).then((r) => r.status);
  const good = () => new Stripe("sk_test_placeholder").webhooks.generateTestHeaderString({ payload, secret });
  const state = async () => {
    const o = await db.execute({ sql: "SELECT status FROM orders WHERE id = ?", args: [id] }), p = await db.execute("SELECT stock FROM products WHERE slug = 'pet-hair-detailing-scraper'");
    return [o.rows[0].status, Number(p.rows[0].stock)];
  };
  const [, before] = await state();
  assert.equal(await send("t=1,v1=forged"), 400);
  assert.equal((await state())[0], "awaiting_payment", "a forged event changes nothing");
  assert.equal(await send(good()), 200);
  assert.deepEqual(await state(), ["paid", before - 3]);
  assert.equal(await send(good()), 200);
  assert.deepEqual(await state(), ["paid", before - 3], "a repeated event changes nothing");
  assert.equal((await (await fetch(base + "/api/cart", { headers: { cookie } })).json()).count, 0);
  console.log("ok    webhook");
} finally { server.kill(); }
