"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { categories, type Product } from "@/data/catalogue";
import { filterProducts, sorts, type Filters, type Sort } from "@/lib/filter";
import { calm } from "@/lib/petals";
import { Btn } from "./Btn";
import { ProductCard } from "./ProductCard";

export function ShopBrowser({ products }: { products: Product[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [f, setF] = useState<Filters>(() => ({
    q: params.get("q") ?? "", type: categories.some((c) => c.id === params.get("type")) ? params.get("type")! : "all",
    sort: (params.get("sort") ?? "") in sorts ? (params.get("sort") as Sort) : "featured", stock: params.get("stock") === "1",
  }));
  // Controls answer at once; the grid follows in an animated change.
  const [view, setView] = useState(f);
  const shown = useMemo(() => filterProducts(products, view), [products, view]);

  function change(next: Partial<Filters>) {
    const v = { ...f, ...next };
    setF(v);
    const apply = () => flushSync(() => setView(v));
    if ("startViewTransition" in document && !calm() && next.q === undefined) document.startViewTransition(apply); else setView(v);
    const u = new URLSearchParams();
    if (v.q) u.set("q", v.q); if (v.type !== "all") u.set("type", v.type); if (v.sort !== "featured") u.set("sort", v.sort); if (v.stock) u.set("stock", "1");
    router.replace(u.size ? `/shop?${u}` : "/shop", { scroll: false });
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
