/* Browser tests. Start the site first (npm run build && npm start), then: npm run test:e2e
   Needs the "playwright" package. BASE_URL defaults to http://localhost:3000. Groups run side by side. */
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const base = process.env.BASE_URL || "http://localhost:3000";
const post = (page, url, data, headers = {}) => page.request.post(base + url, { data, headers });
const quick = (ctx) => { ctx.setDefaultTimeout(8000); return ctx; };
/** Waits until React has taken over the page, so clicks do something. */
const live = async (p) => { await p.waitForFunction(() => { const e = document.querySelector(".cartbtn"); return e && Object.keys(e).some((k) => k.startsWith("__react")); }); await p.waitForTimeout(350); };
const count = async (p) => Number(await p.locator(".cartbtn span").innerText());
const addFrom = async (p, slug) => { await p.goto(`${base}/products/${slug}`); await live(p); await p.locator(".info .buy .btn").click(); await p.locator("dialog.drawer[open] .line").first().waitFor(); };

const groups = {
  async home(ctx) {
    const p = await ctx.newPage(), bad = [];
    p.on("pageerror", (e) => bad.push(e.message)); p.on("console", (m) => m.type() === "error" && bad.push(m.text())); p.on("response", (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
    await p.goto(base); await p.waitForTimeout(1500);
    assert.ok(await p.evaluate(() => document.querySelector(".bill video").currentTime > 0.3), "film plays");
    await p.locator(".billnav button").nth(1).click(); await p.waitForTimeout(1500);
    assert.equal(await p.locator(".bill").getAttribute("data-slide"), "1");
    await p.getByRole("button", { name: "Pause" }).click(); await p.waitForTimeout(200);
    const t = await p.evaluate(() => document.querySelectorAll(".bill video")[1].currentTime); await p.waitForTimeout(500);
    assert.equal(await p.evaluate(() => document.querySelectorAll(".bill video")[1].currentTime), t, "pause holds");
    for (let y = 0; y < (await p.evaluate(() => document.body.scrollHeight)); y += 700) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(90); }
    const small = await p.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.loading !== "lazy").map((i) => i.src));
    assert.deepEqual(small, []); assert.deepEqual(bad, []);
    await p.locator(".foot").getByRole("link", { name: "Questions" }).click(); await p.waitForURL("**/faq"); await p.locator("summary").first().click(); assert.ok(await p.locator("details[open] p").first().isVisible());
  },
  async shop(ctx) {
    const p = await ctx.newPage(); await p.goto(`${base}/shop`); await live(p);
    const n = () => p.locator(".card").count();
    assert.equal(await n(), 4);
    await p.getByText("Grooming", { exact: true }).first().click(); await p.waitForURL("**/shop?type=grooming"); assert.equal(await n(), 1);
    await p.getByText("Everything", { exact: true }).first().click(); await p.waitForTimeout(500);
    await p.getByLabel("Search").fill("carpet"); await p.waitForTimeout(300); assert.ok((await n()) >= 1 && (await n()) < 4);
    await p.getByLabel("Search").fill("zebra"); await p.waitForTimeout(300); assert.ok(await p.getByText("Nothing matches that.").isVisible());
    await p.getByRole("button", { name: "Show everything" }).click(); await p.waitForTimeout(500); assert.equal(await n(), 4);
    await p.getByLabel("Sort by").selectOption("price-up"); await p.waitForTimeout(500); assert.match(await p.locator(".card .t3").first().innerText(), /Glove/);
    await p.goto(`${base}/shop?type=home&sort=price-down`); await live(p); assert.equal(await n(), 2); assert.match(await p.locator(".card .t3").first().innerText(), /Roller/);
    await p.getByLabel("In stock only").check(); assert.equal(await n(), 2);
    await p.locator(".card a").first().click(); await p.waitForURL("**/products/pet-hair-roller");
    await p.locator(".thumbs button").nth(1).click(); await p.waitForTimeout(1200); assert.equal(await p.locator(".thumbs button").nth(1).getAttribute("aria-pressed"), "true");
    assert.equal(await p.locator(".stage > div").count(), 1, "old picture is cleared");
    await p.locator(".play").click(); await p.waitForTimeout(900); assert.ok(await p.evaluate(() => { const v = document.querySelector(".film video"); return v.currentTime > 0.2 && !v.muted; }), "product film plays with sound");
  },
  async cart(ctx) {
    const p = await ctx.newPage(); await addFrom(p, "pet-hair-roller"); assert.equal(await count(p), 1);
    await p.locator("dialog.drawer").getByRole("button", { name: "One more" }).click(); await p.waitForTimeout(500); assert.equal(await count(p), 2);
    await p.keyboard.press("Escape"); await p.waitForTimeout(600); assert.equal(await p.locator("dialog[open]").count(), 0, "Escape closes the cart");
    await addFrom(p, "pet-grooming-glove"); assert.equal(await count(p), 3);
    await p.reload(); await live(p); assert.equal(await count(p), 3, "cart survives a reload");
    const q = await ctx.newPage(); await q.goto(`${base}/cart`); await live(q); assert.equal(await q.locator("main .line").count(), 2);
    assert.equal(await q.locator("main .sum strong").innerText(), "$60.00");
    for (let i = 0; i < 12; i++) { const b = q.locator("main .line").first().getByRole("button", { name: "One more" }); if (await b.isDisabled()) break; await b.click(); await q.waitForTimeout(120); }
    await q.waitForTimeout(500); assert.equal(await q.locator("main .line output").first().innerText(), "10", "stops at ten");
    await q.getByRole("button", { name: /^Remove/ }).first().click(); await q.waitForTimeout(400); assert.equal(await q.locator("main .line").count(), 1);
    await q.getByRole("button", { name: /^Remove/ }).first().click(); await q.locator("main").getByText("Nothing in here yet.").waitFor();
    await q.route("**/api/cart", (r) => r.abort()); await q.goto(`${base}/products/pet-hair-detailing-scraper`); await q.waitForTimeout(800); await q.locator(".info .buy .btn").click(); await q.locator("dialog.drawer[open] .line").waitFor(); assert.equal(await count(q), 1, "cart still works when the connection drops");
  },
  async checkout(ctx) {
    const p = await ctx.newPage(); await p.goto(`${base}/checkout`); await p.locator("main").getByText("Nothing in here yet.").waitFor();
    await addFrom(p, "pet-hair-control-kit"); await p.locator("dialog.drawer").getByRole("link", { name: "Check out" }).click(); await p.waitForURL("**/checkout");
    await p.getByRole("button", { name: "Place test order" }).click(); await p.waitForTimeout(200);
    assert.ok((await p.locator("main .err").count()) >= 6); assert.equal(await p.evaluate(() => document.activeElement.id), "email", "first problem is focused");
    for (const [l, v] of [["Email", "test@example.com"], ["Full name", "Test Person"], ["Street address", "1 Test Street"], ["City", "Boston"], ["State", "MA"], ["ZIP code", "02108"]]) await p.locator("main").getByLabel(l, { exact: true }).fill(v);
    await p.getByRole("button", { name: "Place test order" }).click(); await p.waitForURL("**/order/**"); await p.getByRole("heading", { name: "Test order saved." }).waitFor();
    assert.match(await p.locator("main").innerText(), /\$48\.00/); assert.equal(await count(p), 0, "cart is empty after ordering");
    await p.reload(); await p.getByRole("heading", { name: "Test order saved." }).waitFor();
    assert.equal((await p.goto(`${base}/order/00000000-0000-0000-0000-000000000000`)).status(), 404); assert.equal((await p.goto(`${base}/nowhere`)).status(), 404);
  },
  async forms(ctx) {
    const p = await ctx.newPage(); await p.goto(`${base}/contact`); await live(p);
    await p.getByRole("button", { name: "Send message" }).click(); await p.waitForTimeout(150); assert.equal(await p.locator("main .err").count(), 3);
    await p.getByLabel("Your name").fill("Test Person"); await p.locator("main").getByLabel("Email").fill("test@example.com"); await p.locator("main").getByLabel("Message").fill("Does the detailer work on stairs?");
    await p.getByRole("button", { name: "Send message" }).click(); await p.getByText("Got it, thank you.").waitFor();
    await p.locator("#news-email").fill("nope"); await p.getByRole("button", { name: "Sign up" }).click(); await p.locator("#news-err").waitFor();
    await p.locator("#news-email").fill("test@example.com"); await p.getByRole("button", { name: "Sign up" }).click(); await p.getByText("You're on the list.").waitFor();
  },
  async safety(ctx) {
    const p = await ctx.newPage(); await p.goto(`${base}/shop`);
    assert.equal((await post(p, "/api/cart", { slug: "pet-hair-detailing-scraper", qty: 1, mode: "add" }, { origin: "https://evil.example" })).status(), 403);
    for (const d of [{ slug: "pet-hair-detailing-scraper", qty: -1, mode: "add" }, { slug: "pet-hair-detailing-scraper", qty: 1.5, mode: "add" }, { slug: "pet-hair-detailing-scraper", qty: "1", mode: "add" }, {}]) assert.equal((await post(p, "/api/cart", d)).status(), 400);
    assert.equal((await post(p, "/api/cart", { slug: "nothing", qty: 1, mode: "add" })).status(), 404);
    const c = await (await post(p, "/api/cart", { slug: "pet-hair-detailing-scraper", qty: 1, mode: "add", priceCents: 1 })).json(); assert.equal(c.subtotalCents, 1400, "a price sent by the browser is ignored");
    assert.equal((await post(p, "/api/stripe", { type: "checkout.session.completed" })).status(), 400);
    const r = await p.request.get(base); assert.equal(r.headers()["x-content-type-options"], "nosniff"); assert.match(await r.text(), /noindex/);
  },
  async phone() {
    const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), p = await quick(ctx).newPage();
    await p.goto(base); await live(p); await p.getByRole("button", { name: "Menu" }).tap(); await p.waitForTimeout(700);
    await p.locator("dialog.sheet[open]").getByRole("link", { name: "Shop" }).tap(); await p.waitForURL("**/shop"); await p.waitForTimeout(700); assert.equal(await p.locator("dialog[open]").count(), 0);
    await p.locator(".card a").first().tap(); await p.waitForURL("**/products/**"); await live(p); await p.locator(".info .buy .btn").tap(); await p.locator("dialog.drawer[open] .line").waitFor(); assert.equal(await count(p), 1); await p.waitForTimeout(800);
    const tiny = await p.evaluate(() => [...document.querySelectorAll("dialog[open] button, .info button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 40); }).map((e) => e.innerText)); assert.deepEqual(tiny, [], "touch targets");
    await b.close();
  },
  async widths() {
    const b = await chromium.launch(), wrong = [];
    await Promise.all([320, 390, 768, 1024, 1280, 1920].map(async (w) => {
      const ctx = await b.newContext({ viewport: { width: w, height: w < 700 ? 720 : 900 } }), p = await ctx.newPage();
      for (const u of ["/", "/shop", "/products/pet-hair-roller", "/products/pet-hair-detailing-scraper", "/cart", "/checkout", "/about", "/contact", "/faq", "/shipping-returns", "/privacy", "/terms", "/collections/couches-and-beds", "/collections/cars-and-carpets", "/guides", "/guides/reusable-pet-hair-remover-vs-lint-roller", "/guides/get-pet-hair-out-of-car-carpet"]) {
        await p.goto(base + u, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(150);
        const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) wrong.push(`${w}px ${u} is ${over}px too wide`);
        const h = await p.locator("h1").count(); if (h !== 1) wrong.push(`${u} has ${h} h1`);
      }
    }));
    await b.close(); assert.deepEqual(wrong, []);
  },
};

(async () => {
  const only = process.argv[2];
  if (only) {
    const own = ["phone", "widths"].includes(only), b = own ? null : await chromium.launch();
    try { await groups[only](b && quick(await b.newContext({ viewport: { width: 1360, height: 860 } }))); console.log(`ok    ${only}`); }
    catch (e) { console.log(`FAIL  ${only}\n      ${String(e.message).split("\n").slice(0, 12).join("\n      ")}\n      ${(e.stack.match(/run\.cjs:\d+:\d+/) || [""])[0]}`); process.exitCode = 1; }
    await b?.close(); return;
  }
  const names = Object.keys(groups); let failed = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { for (let n; (n = names.shift()); ) await new Promise((r) => spawn(process.execPath, [__filename, n], { stdio: "inherit" }).on("exit", (c) => { failed += c ? 1 : 0; r(); })); }));
  console.log(failed ? `${failed} group(s) failed` : "All browser tests passed"); process.exitCode = failed ? 1 : 0;
})();
