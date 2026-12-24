# Luxus Finds

The Luxus Finds shop: an animated homepage, product pages, cart, checkout and information pages.

## Run it on a computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
```

```bash
npm run build
```

```bash
npm start
```

Then open http://localhost:3000. Use `npm run dev` instead while editing.

## Before you open the shop

Until you confirm your prices, the shop shows "Sample price", stays out of Google, and refuses to charge cards. This command lists what is still missing:

```bash
npm run launch-check
```

| What | Where |
|---|---|
| Real prices and stock | `src/data/catalogue.ts` for a new database, then the `products` table once the shop has run |
| `pricesConfirmed`, `shippingCents`, `supportEmail`, countries, delivery time, returns | `src/data/store.ts` |
| Anything marked "To confirm" on the site | search the code for `<Todo` |
| Privacy and Terms pages | drafts, need a lawyer |

## Hosting

Vercel suits this project. Copy the names from `.env.example` into its settings.

1. **Database.** Without `DATABASE_URL` the shop uses a file on disk. On Vercel that file is temporary, so orders would be lost. Create a free [Turso](https://turso.tech) database and paste its address and token.
2. **Stripe.** Add `STRIPE_SECRET_KEY`. In Stripe, add a webhook for `checkout.session.completed` pointing at `https://your-domain/api/stripe`, and paste its secret as `STRIPE_WEBHOOK_SECRET`.
3. **Address.** Set `NEXT_PUBLIC_SITE_URL` to your real domain.

Orders, contact messages and newsletter sign-ups are saved in the database. No emails are sent yet: that needs an email service and your support address.

## How it's put together

- `src/lib/petals.ts` is the Petal move, drawn from the logo. `src/lib/motion.ts` ties movement to scrolling.
- `src/components/home/` has one file for each homepage section.
- `src/lib/cart.ts` and `src/lib/orders.ts` run on the server. Prices always come from the database, never from the browser.
- `src/styles/` has plain CSS. Colors and type sizes are at the top of `base.css`.
- Visitors who ask for reduced motion get still pictures and shorter pages.

- `src/lib/seo.ts` writes every title, share card and piece of structured data. `src/data/collections.ts` and `src/data/guides.tsx` hold the collection pages and guides.

Main choices: Next.js and TypeScript for fast pages that search engines can read, GSAP only for scroll timing, and no CSS framework or 3D library.

## Search engines

[SEO-REPORT.md](SEO-REPORT.md) covers what was done, what's left and how to set up Search Console and Analytics. [SEO-KEYWORD-STRATEGY.md](SEO-KEYWORD-STRATEGY.md) says which page targets which search.

## Tests

```bash
npm test
```

```bash
node tests/webhook.mjs
```

`npm run test:seo` crawls the running shop and checks titles, links, sitemap, structured data and pictures. Start the site first.

`npm run test:e2e` drives a real browser through the shop. Start the site first, and install Playwright (`npm i -D playwright && npx playwright install chromium`).

Stop the server before running `npm run build`. A running server can overwrite the new pages with old ones.
