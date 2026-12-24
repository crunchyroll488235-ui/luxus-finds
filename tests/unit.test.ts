import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { catalogue } from "../src/data/catalogue";
import { clampQty, lineFor, total } from "../src/lib/cart-types";
import { filterProducts } from "../src/lib/filter";
import { checkoutDetails, contactMessage, isEmail } from "../src/lib/validate";

const all = { q: "", type: "all", sort: "featured", stock: false } as const;
const good = { email: "A@Example.com ", name: "Ana Reed", line1: "1 Elm St", line2: "", city: "Boston", state: "MA", zip: "02108", country: "us" };

test("quantities stay whole, positive and within stock", () => {
  assert.equal(clampQty(3, 60), 3); assert.equal(clampQty(99, 60), 10); assert.equal(clampQty(5, 2), 2); assert.equal(clampQty(-4, 60), 0); assert.equal(clampQty(2.9, 60), 2);
});
test("totals are exact in cents", () => {
  const v = total([lineFor(catalogue[0], 2), lineFor(catalogue[1], 3)]);
  assert.equal(v.count, 5); assert.equal(v.subtotalCents, 2 * catalogue[0].priceCents + 3 * catalogue[1].priceCents);
});
test("search, category, sort and stock filters", () => {
  assert.equal(filterProducts(catalogue, all).length, 4);
  assert.deepEqual(filterProducts(catalogue, { ...all, type: "grooming" }).map((p) => p.slug), ["pet-grooming-glove"]);
  assert.ok(filterProducts(catalogue, { ...all, q: "CARPET" }).some((p) => p.slug === "pet-hair-detailing-scraper"));
  assert.equal(filterProducts(catalogue, { ...all, q: "zebra" }).length, 0);
  const up = filterProducts(catalogue, { ...all, sort: "price-up" }).map((p) => p.priceCents);
  assert.deepEqual(up, [...up].sort((a, b) => a - b));
  assert.equal(filterProducts([{ ...catalogue[0], stock: 0 }], { ...all, stock: true }).length, 0);
});
test("checkout details are checked and tidied", () => {
  const ok = checkoutDetails(good, ["US"]);
  assert.ok("ok" in ok); if ("ok" in ok) { assert.equal(ok.ok.email, "a@example.com"); assert.equal(ok.ok.address.country, "US"); }
  const bad = checkoutDetails({ ...good, email: "nope", zip: "12" }, ["US"]);
  assert.ok("errors" in bad); if ("errors" in bad) assert.deepEqual(Object.keys(bad.errors).sort(), ["email", "zip"]);
  const abroad = checkoutDetails({ ...good, zip: "75001", country: "FR" }, ["US"]);
  assert.ok("errors" in abroad); if ("errors" in abroad) assert.deepEqual(Object.keys(abroad.errors), ["country"]);
  assert.ok("errors" in checkoutDetails(null, ["US"]));
});
test("contact messages and emails", () => {
  assert.ok(isEmail("a@b.co")); assert.ok(!isEmail("a@b")); assert.ok(!isEmail("a b@c.com"));
  assert.ok("errors" in contactMessage({ name: "A", email: "x", body: "hi" }));
});
test("every picture and related product in the catalogue exists", () => {
  for (const p of catalogue) { for (const x of p.photos) assert.ok(existsSync(`public${x.src}`), x.src); for (const r of p.related) assert.ok(catalogue.some((q) => q.slug === r), r); }
});
