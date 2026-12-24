"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { clampQty, emptyCart, lineFor, total, type CartView } from "@/lib/cart-types";

type Cart = {
  cart: CartView; ready: boolean; open: boolean; setOpen: (v: boolean) => void; error: string;
  add: (slug: string, qty: number) => Promise<boolean>; setQty: (slug: string, qty: number) => void; empty: () => void;
};
const Ctx = createContext<Cart | null>(null);
export const useCart = () => useContext(Ctx)!;
const KEY = "lf-cart-copy";

/**
 * The server cart is the truth. A copy in this browser fills the page instantly on the next
 * visit, and keeps the cart usable if the connection drops.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartView>(emptyCart);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const now = useRef(cart);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const pending = useRef(0);

  const keep = useCallback((v: CartView) => {
    now.current = v;
    setCart(v);
    try { localStorage.setItem(KEY, JSON.stringify(v.lines.map((l) => [l.slug, l.qty]))); } catch {}
  }, []);

  /** Same arithmetic as the server, used for the instant update and as a fallback. */
  const locally = useCallback(async (slug: string, qty: number, mode: "add" | "set") => {
    const { bySlug } = await import("@/data/catalogue");
    const lines = [...now.current.lines];
    const i = lines.findIndex((l) => l.slug === slug);
    const product = bySlug(slug);
    if (i < 0 && !product) return;
    const line = i >= 0 ? lines[i] : lineFor(product!, 0);
    const next = clampQty(mode === "add" ? line.qty + qty : qty, line.stock);
    if (i >= 0) next ? (lines[i] = { ...line, qty: next }) : lines.splice(i, 1);
    else if (next) lines.push({ ...line, qty: next });
    keep(total(lines));
  }, [keep]);

  useEffect(() => {
    (async () => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as [string, number][];
        if (saved.length) {
          const { bySlug } = await import("@/data/catalogue");
          setCart((c) => (c.count ? c : total(saved.flatMap(([s, q]) => { const p = bySlug(s); return p ? [lineFor(p, clampQty(q, p.stock))] : []; }))));
        }
      } catch {}
      try {
        const r = await fetch("/api/cart");
        if (r.ok && !pending.current) keep(await r.json());
        else if (!r.ok) throw 0;
      } catch { setCart((c) => (now.current = c)); }
      setReady(true);
    })();
  }, [keep]);

  const change = useCallback((slug: string, qty: number, mode: "add" | "set") => {
    setError("");
    pending.current++;
    // The page changes at once. Requests go out one at a time so they arrive in order.
    const shown = locally(slug, qty, mode);
    const run = async () => {
      await shown;
      try {
        const r = await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, qty, mode }) });
        const data = await r.json().catch(() => null);
        pending.current--;
        if (r.ok && data) { if (!pending.current) keep(data); return true; }
        if (data?.error) { setError(data.error); const now = await fetch("/api/cart").catch(() => null); if (now?.ok && !pending.current) keep(await now.json()); return false; }
      } catch { pending.current--; }
      return true; // offline: the local copy stands and checkout checks again
    };
    const p = queue.current.then(run, run);
    queue.current = p;
    return p;
  }, [keep, locally]);

  const value = useMemo<Cart>(() => ({
    cart, ready, open, setOpen, error,
    add: (s, q) => change(s, q, "add"), setQty: (s, q) => void change(s, q, "set"), empty: () => keep(emptyCart),
  }), [cart, ready, open, error, change, keep]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
