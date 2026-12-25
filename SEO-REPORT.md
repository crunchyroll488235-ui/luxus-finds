# Luxus Finds: SEO report

December 24, 2026. The keyword research is in [SEO-KEYWORD-STRATEGY.md](SEO-KEYWORD-STRATEGY.md).

## Where things stand

The shop is technically ready for search engines, and closed to them on purpose. It has no public address yet and its prices are samples I made up, so Google should not list it today. When you confirm your prices and set `pricesConfirmed: true`, every page opens at once. I tested that in a copy of the shop.

Nothing here is indexed, and nobody can promise rankings. A new shop with no reviews and no links usually needs months before competitive searches bring visitors.

To see what still blocks the launch:

```bash
npm run launch-check
```

## 1. Audit: what I found before changing anything

I crawled all 12 pages of the published version.

| Priority | Problem | Now |
|---|---|---|
| Critical | Every page `noindex`, by design, but with nothing explaining how to open the shop | One documented switch, plus `launch-check` |
| Critical | Sample prices, no domain, no shipping or returns terms | **Needs you** |
| High | 8 of 12 pages had no canonical link, nor did filtered or tracked addresses | All pages have one |
| High | No page for how people search ("for couch", "for car") | 3 collection pages |
| High | Nothing for "how to" or "versus" searches | 4 guides |
| High | Weak titles: "Shop", "Questions", "Detailing Scraper" | Rewritten, all unique |
| Medium | Structured data on products only | 7 types, matching each page |
| Medium | Shipping, Privacy and Terms shared the homepage description | All unique |
| Medium | One share picture for the whole site | Own picture for each product, collection and guide |
| Medium | robots.txt blocked the cart, which hid its `noindex` tag | Cart readable, still `noindex` |
| Medium | Shop page had 52 words, and its pictures no description | Introduction, links and alt text |
| Medium | Homepage heading hidden from view | Visible, in the same place and style |
| Low | `/Shop`, `/products` and `/collections` gave errors | Permanent redirects |
| Low | Picture names like `detailer.webp` | Descriptive names |

What was already good: pages arrive as finished HTML, no broken links, real 404 pages, picture sizes set.

## 2. Technical changes

- **Metadata.** `src/lib/seo.ts` writes the title, description, canonical, Open Graph, X card and robots tag for every page.
- **Addresses.** Lowercase with hyphens. Capitals, trailing slashes and old addresses redirect in one step. Filters such as `/shop?type=home` point back to `/shop`.
- **Two products renamed** to what people call them: `/products/pet-hair-detailing-scraper` and `/products/pet-grooming-glove`. Prices, stock and saved carts move along.
- **Products.** Each has a search title, original description, details, questions, breadcrumbs and links to its collections and guides.
- **Links.** Homepage to collections to products, products to guides, guides back to both. The footer and menu reach everything.
- **Language.** US English and US dollars. No `hreflang`, because there is only one version. You confirmed the United States as the first market on December 25, 2026.
- **Analytics.** Google Analytics 4 with product views, add to cart, checkout and purchases. Off until you add an ID, and off for each visitor until they agree. Private order links are never sent.
- **Shop filters** no longer ask the server for a new page on every click.

Addresses do not end in a slash (`/shop`, not `/shop/`). Your brief showed slashes. Both work the same for Google as long as one redirects to the other, and this is what the shop already used.

## 3 to 5. Keywords, page map and content strategy

See [SEO-KEYWORD-STRATEGY.md](SEO-KEYWORD-STRATEGY.md). No search volumes are included, because I had no tool that measures them.

The guides name Hagerty, Whole Dog Journal, Texas A&M and the American Kennel Club. I could read those only as excerpts in search results, not the full articles. Please open the four links once before launch.

## 6. Structured data

| Type | Where | Notes |
|---|---|---|
| Organization, WebSite | Every page | State and country from the box. No street address |
| Product | 4 products | Real photos only. Illustrations are left out |
| Offer | 4 products | Appears only after prices are confirmed. Price and stock come from the database |
| BreadcrumbList | Shop, products, collections, guides | Matches the visible trail |
| CollectionPage, ItemList | Shop, collections | |
| Article | 4 guides | Author is Luxus Finds. A named person would be stronger |
| VideoObject | Roller and kit pages | Valid, but Google mostly shows video results for pages where the video is the main content |

**Left out on purpose:** ratings and reviews (you have none yet), LocalBusiness (no shop to visit), and barcodes. I tried to read the barcode in your photos and couldn't do it reliably. Type the number from the box into `gtin` in `src/data/catalogue.ts`.

## 7. Sitemap and robots.txt

**`/sitemap.xml`** lists 20 addresses: homepage, shop, 3 collections, 4 products, 5 guide pages and 6 information pages, with pictures, films and real change dates. It is built from the database. Switch a product off and it disappears within the hour. Cart, checkout, orders and filtered pages are not in it.

**`/robots.txt`** blocks only `/api/`. Pictures, films, styles and scripts are open.

A product you add in `src/data/catalogue.ts` joins the shop, sitemap, metadata and structured data by itself. When you edit its text, change its `updated` date.

## 8. Performance

Measured with Lighthouse on this build: simulated mid-range phone on slow 4G, except the last row. Scores are out of 100.

| Page | Speed | Main content visible (LCP) | Layout shift (CLS) | Blocking time (TBT) |
|---|---|---|---|---|
| Homepage | 98 to 99, three runs | 0.8 s | 0 | 100 to 150 ms |
| Shop | 100 | 0.8 s | 0 | 90 ms |
| Product (roller) | 99 | 1.1 s | 0 | 120 ms |
| Collection (couches and beds) | 99 | 1.1 s | 0 | 110 ms |
| Guide (comparison) | 100 | 1.0 s | 0 | 80 ms |
| Homepage on a computer | 100 | 0.2 s | 0 | 0 ms |

Accessibility and best practices score 100 on all of them. The SEO score is 69 while the shop is closed, only because of `noindex`. In the simulated launch it was 100 on all five page types.

Google's targets are LCP under 2.5 s and CLS under 0.1. The third, INP (under 200 ms), can only be measured with real visitors. Blocking time is the closest stand-in. These are lab numbers from a local machine, so hosting and distance will change them. Check PageSpeed Insights after launch.

**What changed**
- The shop now arrives complete, filters included, and its main picture loads first. Measured just before and after that change, LCP went from 2.2 s to 0.8 s.
- The homepage scored 93 on phones in the published version, with 320 ms of blocking time.
- The main picture on every page is requested first. The rest load as you scroll.
- Pictures are served as AVIF or WebP in the size each screen needs.
- Phones get their own vertical films. The homepage fetches the second film only shortly before its turn, and product films wait for a tap.
- Analytics loads after everything else, and only with consent.

## Tests

`npm run test:seo` crawls the running shop. Your 14 checks:

| Check | Result |
|---|---|
| 1 Unique titles and descriptions | Pass |
| 2 Canonicals | Pass |
| 3 Sitemap | Pass |
| 4 robots.txt | Pass |
| 5 Structured data | Pass against my own rules. Google's test needs the live site |
| 6 Products can be indexed | Pass, in the simulated launch |
| 7 Alternative text | Pass |
| 8 Internal links | Pass |
| 9 No orphan pages | Pass |
| 10 No accidental noindex | Pass, in both states |
| 11 Mobile performance | Section 8 |
| 12 No serious display problems | Pass at six widths from 320 to 1920 pixels, in Chromium only |
| 13 No duplicate metadata | Pass |
| 14 No broken addresses | Pass |

These need a public address, so nobody could run them yet: Google's [Rich Results Test](https://search.google.com/test/rich-results), [PageSpeed Insights](https://pagespeed.web.dev) and Search Console.

## 9. Remaining issues

**Only you can settle these**
1. Real prices and stock.
2. A domain and hosting.
3. Shipping price, delivery time and returns. Google's shop listings ask for them too.
4. A support email address.
5. US sales tax: where you must collect it, and how. The checkout does not add tax yet. An accountant can tell you which states apply.
6. Barcode numbers, and your real social profiles if you have any.
7. A lawyer's check of Privacy and Terms, including the analytics wording.

**Known limits**
- No reviews. Ask real customers after launch. Never buy or write them.
- The room and car scenes are illustrations and labelled that way. Real photos in real homes would do more for trust and for picture search.
- Safari, Firefox and real phones are untested.

## 10. Setting up Google, Bing and Analytics

Do this once the shop is live on its own domain. No account is connected yet.

**Before you start**
1. In your hosting settings, set `NEXT_PUBLIC_SITE_URL` to your full address, such as `https://www.your-domain.com`.
2. In `src/data/store.ts`, set `pricesConfirmed: true`. Deploy.
3. Open your homepage, view its source and check that the robots tag says `index, follow`.

**Google Search Console**
1. Go to [search.google.com/search-console](https://search.google.com/search-console) and add a property.
2. Choose **Domain** and add the TXT record it shows at your domain provider. Or choose **URL prefix**, then **HTML tag**, and put only the code inside `content="..."` into `GOOGLE_SITE_VERIFICATION`. Deploy, then click Verify.
3. Open **Sitemaps**, enter `sitemap.xml` and submit.
4. Use **URL inspection** on the homepage, the kit and the roller, and request indexing for each.
5. After a few days check **Pages** for what is indexed and why not. After a few weeks check **Performance** for real searches.

**Bing Webmaster Tools**
1. Go to [bing.com/webmasters](https://www.bing.com/webmasters) and import your site from Search Console.
2. Or verify by tag: put the code into `BING_SITE_VERIFICATION`, deploy and submit the sitemap.

**Google Analytics 4**
1. Create a property and a **Web** data stream at [analytics.google.com](https://analytics.google.com).
2. Put the ID that starts with `G-` into `NEXT_PUBLIC_GA_ID` and deploy.
3. In the data stream, open **Enhanced measurement**, then the page view settings, and turn off **Page changes based on browser history events**. The shop sends page views itself, so they would be counted twice.
4. Visit your shop, choose **Allow**, and watch the visit appear under **Realtime**.
5. Place a test order and check that `purchase` arrives. Its value is goods only, without shipping, as Google asks.
6. Link Search Console under **Admin**, **Product links**.

Visitors who choose "No thanks" are not counted, so Analytics will always show fewer orders than your shop does. Trust the shop's own orders for money.

**Google Merchant Center** is worth adding once prices, shipping, returns and barcodes are in place. It can list products for free.

## 11. Roadmap

| When | What | How you know it works |
|---|---|---|
| Launch week | Settle section 9. Connect Search Console, Bing and Analytics. Run the Rich Results Test on one product | Sitemap read without errors |
| Month 1 | Request indexing for main pages. Merchant Center. Ask first buyers for reviews | Key pages indexed. You rank for "Luxus Finds" |
| Months 2 to 3 | Real photos. One first-hand guide a month. Send the kit to pet and car writers for honest testing | First searches that don't contain your name |
| Months 4 to 6 | Improve pages at positions 5 to 20. Add genuine reviews to the pages, then to structured data | More clicks from the same pages |
| Months 6 to 12 | Publish your own timed test of rollers against sticky sheets. Add collections only where Search Console shows demand | Links you didn't ask for |

Every month: read Search Console's **Pages** and **Performance** reports, and run `npm run test:seo` after each change.
