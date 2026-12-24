/* npm run launch-check : what still stops the shop from being found and from selling. */
import { readFileSync } from "node:fs";
import { globSync } from "node:fs";
import { catalogue } from "../src/data/catalogue";
import { store } from "../src/data/store";

const rows: [ok: boolean, what: string, how: string][] = [
  [store.pricesConfirmed, "Prices confirmed", "Set real prices in src/data/catalogue.ts, then pricesConfirmed: true in src/data/store.ts. Search engines are kept out until then."],
  [!!process.env.NEXT_PUBLIC_SITE_URL && !/localhost/.test(process.env.NEXT_PUBLIC_SITE_URL), "Public address", "Set NEXT_PUBLIC_SITE_URL to your real domain, for example https://www.example.com"],
  [store.shippingCents !== null, "Shipping price", "shippingCents in src/data/store.ts"],
  [store.returnsWindowDays !== null, "Returns window", "returnsWindowDays in src/data/store.ts"],
  [store.supportEmail !== null, "Support email", "supportEmail in src/data/store.ts"],
  [catalogue.every((p) => p.gtin), "Product barcodes (GTIN)", "The number under the barcode on each box, in src/data/catalogue.ts. Helps Google Shopping."],
  [store.profiles.length > 0, "Brand profiles", "Your real social pages, in profiles in src/data/store.ts"],
  [!!process.env.GOOGLE_SITE_VERIFICATION, "Search Console code", "GOOGLE_SITE_VERIFICATION (not needed if you verify by DNS)"],
  [!!process.env.STRIPE_SECRET_KEY, "Stripe key", "STRIPE_SECRET_KEY"],
];
const todo = globSync("src/app/**/*.tsx").reduce((n, f) => n + (readFileSync(f, "utf8").match(/<Todo/g)?.length ?? 0), 0);
rows.push([todo === 0, `"To confirm" notes on the site (${todo})`, "Search the code for <Todo"]);
for (const [ok, what, how] of rows) console.log(`${ok ? "done   " : "MISSING"}  ${what}${ok ? "" : `\n         ${how}`}`);
console.log(store.pricesConfirmed ? "\nSearch engines may index the shop." : "\nSearch engines are asked to stay out (noindex) until prices are confirmed.");
