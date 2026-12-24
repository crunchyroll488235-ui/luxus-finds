/* Search checks. Start the site first (npm run build && npm start), then: npm run test:seo
   Crawls the running shop from the homepage, the way a search engine does. BASE_URL defaults to http://localhost:3000.
   Works in both states: before launch every page must be closed to search engines, after launch only cart, checkout and orders. */
const base = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const problems = [], passed = [];
const check = (name, bad) => { const list = bad.filter(Boolean); (list.length ? problems : passed).push(name); console.log(`${list.length ? "FAIL" : "ok  "}  ${name}${list.map((x) => `\n      ${x}`).join("")}`); };
const text = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].slice(1).map((m) => [m[1].toLowerCase(), text(m[2] ?? "")]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => attrs(m[0]));
const get = (path) => fetch(base + path, { redirect: "manual" });
const all = async (list, work, size = 6) => { const q = [...list]; await Promise.all(Array.from({ length: size }, async () => { while (q.length) await work(q.shift()); })); };

const sitemapXml = await (await get("/sitemap.xml")).text();
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => text(m[1]));
const site = new URL(locs[0]).origin, pathOf = (u) => { const x = new URL(u, site); return x.origin === site ? x.pathname + x.search : null; };
const listed = locs.map(pathOf);

function read(path, status, html) {
  const head = html.slice(0, html.indexOf("</head>")), metas = tags(html, "meta"), meta = (k) => metas.find((m) => m.name === k || m.property === k)?.content;
  const body = html.slice(html.indexOf("<body")).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
  return {
    path, status, html, title: text(head.match(/<title>([^<]*)/)?.[1] ?? ""), desc: meta("description") ?? "", canonical: tags(html, "link").filter((l) => l.rel === "canonical").map((l) => l.href), robots: meta("robots") ?? "",
    og: Object.fromEntries(["title", "description", "url", "image", "type"].map((k) => [k, meta(`og:${k}`)])), card: meta("twitter:card"), cardImage: meta("twitter:image"), lang: tags(html, "html")[0]?.lang, viewport: meta("viewport"),
    heads: [...body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => [Number(m[1]), text(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()]),
    links: [...new Set(tags(body, "a").map((a) => a.href).filter((h) => h && !/^(mailto|tel|#)/.test(h)).map((h) => pathOf(h)?.split("#")[0]).filter(Boolean))],
    imgs: tags(body, "img"), media: [...tags(body, "source").map((s) => s.src), ...tags(body, "video").flatMap((v) => [v.src, v.poster])].filter(Boolean),
    words: text(body.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " "), data: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]),
  };
}

// Crawl from the homepage by following links only
const pages = new Map(), inbound = new Map(), moved = [], broken = [], queue = ["/"], seen = new Set(["/"]);
while (queue.length) await all(queue.splice(0), async (path) => {
  const r = await get(path);
  if (r.status >= 300 && r.status < 400) return moved.push(path);
  const p = read(path, r.status, await r.text());
  if (r.status !== 200) return broken.push(`${path} gives ${r.status}`);
  pages.set(path, p);
  for (const l of p.links) { if (l !== path) inbound.set(l, (inbound.get(l) ?? new Set()).add(path)); if (!seen.has(l)) { seen.add(l); queue.push(l); } }
});
const list = [...pages.values()], hidden = (p) => /^\/(cart|checkout|order)/.test(p), open = list.filter((p) => !hidden(p.path));
const live = !/noindex/.test(pages.get("/").robots);
console.log(`${list.length} pages, ${live ? "open to search engines" : "closed to search engines until prices are confirmed"}\n`);

const twice = (key) => { const m = new Map(); for (const p of open) m.set(p[key], [...(m.get(p[key]) ?? []), p.path]); return [...m].filter(([, v]) => v.length > 1).map(([k, v]) => `"${k}" on ${v.join(", ")}`); };
check("1  Every page has its own title and description", [...twice("title"), ...twice("desc"), ...open.flatMap((p) => [(p.title.length < 15 || p.title.length > 65) && `${p.path} title has ${p.title.length} characters`, (p.desc.length < 70 || p.desc.length > 165) && `${p.path} description has ${p.desc.length} characters`])]);
check("2  Canonical links point to the page itself", open.map((p) => (p.canonical.length !== 1 || pathOf(p.canonical[0]) !== p.path) && `${p.path} has ${p.canonical.join(" and ") || "none"}`));
const variants = [["/shop?type=home&sort=price-up", "/shop"], ["/?utm_source=x&gclid=1", "/"], ["/products/pet-hair-roller?ref=a", "/products/pet-hair-roller"]];
check("2  Addresses with parameters point back to the clean page", await Promise.all(variants.map(async ([v, want]) => { const c = read(v, 200, await (await get(v)).text()).canonical[0]; return pathOf(c ?? "x:/") !== want && `${v} has ${c}`; })));
const hops = [["/shop/", "/shop"], ["/SHOP", "/shop"], ["/Products/Pet-Hair-Roller", "/products/pet-hair-roller"], ["/products", "/shop"], ["/collections", "/shop"], ["/products/detailer", "/products/pet-hair-detailing-scraper"], ["/products/grooming-glove", "/products/pet-grooming-glove"]];
check("2  Duplicate addresses redirect permanently in one step", await Promise.all(hops.map(async ([from, to]) => { const r = await get(from), at = r.headers.get("location"); return (r.status !== 308 || new URL(at, base).pathname !== to) && `${from} gives ${r.status} ${at}`; })));
check("3  Sitemap lists every open page and nothing else", [...open.filter((p) => !listed.includes(p.path)).map((p) => `${p.path} is missing`), ...listed.filter((l) => hidden(l) || l.includes("?") || l.startsWith("/api")).map((l) => `${l} should not be listed`), new Set(listed).size !== listed.length && "an address is listed twice"]);
const extra = [...sitemapXml.matchAll(/<(?:image:loc|video:thumbnail_loc|video:content_loc)>([^<]+)</g)].map((m) => pathOf(text(m[1])));
const files = new Map(), ok = async (path) => { if (!files.has(path)) files.set(path, get(path).then(async (r) => { await r.body?.cancel(); return r.status; })); return files.get(path); };
const missing = async (paths, note = "") => (await Promise.all([...new Set(paths)].map(async (p) => { const s = await ok(p); return s !== 200 && `${p} gives ${s}${note}`; }))).filter(Boolean);
check("3  Every address, picture and film in the sitemap answers", await missing([...listed, ...extra]));
const robots = await (await get("/robots.txt")).text(), blocked = [...robots.matchAll(/^Disallow: *(\S+)/gim)].map((m) => m[1]);
check("4  robots.txt names the sitemap and blocks no page or file that matters", [!robots.includes(`Sitemap: ${site}/sitemap.xml`) && "no sitemap line", ...["/", "/shop", "/products/x", "/collections/x", "/guides/x", "/img/x.webp", "/film/x.mp4", "/og/x.jpg", "/_next/static/x.js", "/_next/static/x.css", "/_next/image", "/cart", "/checkout"].map((p) => blocked.some((b) => p.startsWith(b)) && `${p} is blocked`)]);

const need = { Organization: ["name", "url", "logo"], WebSite: ["name", "url"], Product: ["name", "description", "image", "brand", "url"], BreadcrumbList: ["itemListElement"], CollectionPage: ["name", "url", "mainEntity"], Article: ["headline", "image", "datePublished", "dateModified", "author"], VideoObject: ["name", "description", "thumbnailUrl", "uploadDate", "contentUrl", "duration"] };
const nodes = new Map(), wrong = [];
for (const p of list) { const found = []; for (const raw of p.data) try { found.push(...JSON.parse(raw)["@graph"]); } catch { wrong.push(`${p.path} has unreadable structured data`); } nodes.set(p.path, found); }
const pick = (path, type) => nodes.get(path).find((n) => n["@type"] === type), says = (p, s) => p.words.toLowerCase().includes(String(s).toLowerCase());
for (const p of open) {
  for (const n of nodes.get(p.path)) { if (!need[n["@type"]]) wrong.push(`${p.path} has unexpected ${n["@type"]}`); for (const k of need[n["@type"]] ?? []) if (!n[k] || (Array.isArray(n[k]) && !n[k].length)) wrong.push(`${p.path} ${n["@type"]} lacks ${k}`); }
  if (/aggregateRating|"review"|LocalBusiness/.test(p.data.join())) wrong.push(`${p.path} claims ratings, reviews or a shop location`);
  const must = p.path.startsWith("/products/") ? ["Product", "BreadcrumbList"] : p.path.startsWith("/collections/") || p.path === "/shop" ? ["CollectionPage", "BreadcrumbList"] : p.path.startsWith("/guides/") ? ["Article", "BreadcrumbList"] : [];
  for (const t of ["Organization", "WebSite", ...must]) if (!pick(p.path, t)) wrong.push(`${p.path} has no ${t}`);
  for (const [i, c] of (pick(p.path, "BreadcrumbList")?.itemListElement ?? []).entries()) if (c.position !== i + 1 || !says(p, c.name) || !(c.item === site || seen.has(pathOf(c.item)))) wrong.push(`${p.path} breadcrumb "${c.name}" does not match the page`);
  const g = pick(p.path, "Article"); if (g && g.headline !== p.heads.find(([l]) => l === 1)?.[1]) wrong.push(`${p.path} headline differs from the heading`);
  const x = pick(p.path, "Product"); if (!x) continue;
  if (!says(p, x.name) || !says(p, x.description)) wrong.push(`${p.path} name or description is not visible`);
  for (const a of x.additionalProperty) if (!says(p, a.name) || !says(p, a.value)) wrong.push(`${p.path} "${a.name}" is not visible`);
  if (!live && x.offers) wrong.push(`${p.path} publishes an unconfirmed price`);
  if (live && !(x.offers?.priceCurrency && /schema\.org\/(InStock|OutOfStock)/.test(x.offers.availability) && says(p, x.offers.price))) wrong.push(`${p.path} offer is missing or differs from the visible price`);
}
check("5  Structured data is valid, complete and matches the page", wrong);
check("5  Every file named in structured data answers", await missing([...nodes.values()].flat().flatMap((n) => [n.logo?.url, ...[n.image ?? []].flat(), ...(n.thumbnailUrl ?? []), n.contentUrl]).filter(Boolean).map(pathOf)));
const products = open.filter((p) => p.path.startsWith("/products/"));
check("6  Products can be read without JavaScript", [products.length < 4 && `only ${products.length} products found`, ...products.map((p) => p.words.split(" ").length < 250 && `${p.path} has only ${p.words.split(" ").length} words`)]);
check("7  Pictures have alternative text, or are marked decorative on purpose", list.flatMap((p) => p.imgs.map((i) => (i.alt === undefined ? `${p.path} ${i.src}` : !i.alt && !/^\/(shop|products|collections|guides)/.test(p.path) && p.path !== "/" ? `${p.path} empty: ${i.src}` : (!i.width || !i.height) && !("data-nimg" in i) && `${p.path} no size: ${i.src}`))));
check("8  Internal links work and do not pass through redirects", [...broken, ...moved.map((m) => `${m} redirects, linked from ${[...(inbound.get(m) ?? [])].slice(0, 3)}`)]);
check("9  No page is an orphan", [...listed.filter((l) => !pages.has(l)).map((l) => `${l} is not linked from anywhere`), ...open.filter((p) => p.path !== "/" && (inbound.get(p.path)?.size ?? 0) < 2).map((p) => `${p.path} has fewer than two pages linking to it`)]);
check("10 Search engines are let in, or kept out, on purpose", [...open.map((p) => (live ? /noindex|nofollow/.test(p.robots) : !/noindex/.test(p.robots)) && `${p.path} says "${p.robots}"`), ...(await Promise.all(["/cart", "/checkout"].map(async (u) => !/noindex/.test(read(u, 200, await (await get(u)).text()).robots) && `${u} must not be indexed`)))]);
check("12 One main heading, and no skipped heading levels", list.flatMap((p) => [p.heads.filter(([l]) => l === 1).length !== 1 && `${p.path} has ${p.heads.filter(([l]) => l === 1).length}`, p.heads.some(([l], i) => i && l > p.heads[i - 1][0] + 1) && `${p.path} skips a level`]));
check("12 Language and phone layout are declared", list.flatMap((p) => [!/^en/.test(p.lang ?? "") && p.path, !/width=device-width/.test(p.viewport ?? "") && `${p.path} viewport`]));
check("13 Share cards are complete", open.flatMap((p) => [Object.entries(p.og).filter(([, v]) => !v).map(([k]) => `${p.path} lacks og:${k}`).join(", "), p.og.url && p.canonical[0] !== p.og.url && `${p.path} og:url differs`, p.card !== "summary_large_image" && `${p.path} has no X card`]));
check("13 Share pictures answer, and products, collections and guides have their own", [...(await missing(open.map((p) => pathOf(p.og.image ?? "/none")))), ...(() => { const m = {}; for (const p of open) if (/^\/(products|collections|guides)\//.test(p.path)) (m[p.og.image] ??= []).push(p.path); return Object.values(m).filter((v) => v.length > 1).map((v) => `shared by ${v}`); })()]);
check("14 No broken pictures or films", await missing(list.flatMap((p) => [...p.imgs.map((i) => i.src), ...p.media]).map((s) => pathOf(s)).filter(Boolean)));
check("14 Unknown addresses give a real 404", await Promise.all(["/nope", "/products/nope", "/collections/nope", "/guides/nope"].map(async (u) => { const r = await get(u); return r.status !== 404 && `${u} gives ${r.status}`; })));
console.log(problems.length ? `\n${problems.length} check(s) failed` : `\nAll ${passed.length} search checks passed`);
console.log("Check 11, phone speed, needs Lighthouse or PageSpeed Insights. See SEO-REPORT.md.");
process.exitCode = problems.length ? 1 : 0;
