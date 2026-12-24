"use client";
import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { categories, type Product } from "@/data/catalogue";
import { filterProducts, sorts, type Filters, type Sort } from "@/lib/filter";
import { calm } from "@/lib/petals";
import { Btn } from "./Btn";
import { ProductCard } from "./ProductCard";

function fromAddress(search: string): Filters {
  const p = new URLSearchParams(search), type = p.get("type"), sort = p.get("sort") ?? "";
  return { q: p.get("q") ?? "", type: type && categories.some((c) => c.id === type) ? type : "all", sort: sort in sorts ? (sort as Sort) : "featured", stock: p.get("stock") === "1" };
}

export function ShopBrowser({ products }: { products: Product[] }) {
  const [f, setF] = useState<Filters>(() => fromAddress(""));
  // Controls answer at once; the grid follows in an animated change.
  const [view, setView] = useState(f);
  // The server sends the full, unfiltered shop. A shared link with filters is applied as soon as the page wakes up.
  useEffect(() => { if (location.search) { const v = fromAddress(location.search); setF(v); setView(v); } }, []);
  const shown = useMemo(() => filterProducts(products, view), [products, view]);

  function change(next: Partial<Filters>) {
    const v = { ...f, ...next };
    setF(v);
    const apply = () => flushSync(() => setView(v));
    if ("startViewTransition" in document && !calm() && next.q === undefined) document.startViewTransition(apply); else setView(v);
    const u = new URLSearchParams();
    if (v.q) u.set("q", v.q); if (v.type !== "all") u.set("type", v.type); if (v.sort !== "featured") u.set("sort", v.sort); if (v.stock) u.set("stock", "1");
    // Everything is already on the page, so only the address changes. No trip to the server.
    window.history.replaceState(null, "", u.size ? `/shop?${u}` : "/shop");
  }
  const reset = () => change({ q: "", type: "all", sort: "featured", stock: false });

  return (
    <>
      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="chips"><legend className="sr">Show</legend>
          {[{ id: "all", label: "Everything" }, ...categories].map((c) => (
            <label key={c.id}><input type="radio" name="type" value={c.id} checked={f.type === c.id} onChange={() => change({ type: c.id })} /><span>{c.label}</span></label>
          ))}
        </fieldset>
        <div className="field"><label htmlFor="q">Search</label><input id="q" type="search" value={f.q} onChange={(e) => change({ q: e.target.value })} autoComplete="off" /></div>
        <div className="field"><label htmlFor="sort">Sort by</label><select id="sort" value={f.sort} onChange={(e) => change({ sort: e.target.value as Sort })}>{Object.entries(sorts).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <label className="check"><input type="checkbox" checked={f.stock} onChange={(e) => change({ stock: e.target.checked })} />In stock only</label>
      </form>
      <p className="small count" role="status">{shown.length === 1 ? "1 product" : `${shown.length} products`}</p>
      {shown.length ? <div className="grid">{shown.map((p, i) => <ProductCard key={p.slug} p={p} priority={i < 2} />)}</div> : (
        <div className="none"><p className="t2">Nothing matches that.</p><p className="lead">Try a shorter word, like "carpet" or "glove".</p><Btn onClick={reset}>Show everything</Btn></div>
      )}
    </>
  );
}
