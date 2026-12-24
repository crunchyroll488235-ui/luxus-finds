"use client";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";
import { consent, pageView, track } from "@/lib/track";

/** Loads nothing without a measurement id, and nothing until the visitor says yes. */
export function Analytics({ id }: { id?: string }) {
  const [choice, setChoice] = useState<string | null>("unknown");
  const path = usePathname();
  useEffect(() => setChoice(consent.read()), []);
  const on = !!id && choice === "yes";
  useEffect(() => { if (on) pageView(); }, [on, path]);
  if (!id) return null;
  const choose = (v: "yes" | "no") => { consent.save(v); setChoice(v); };
  return (
    <>
      {on && <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`} strategy="lazyOnload" />}
      {choice === null && <section className="consent" data-ground="black" aria-label="Visitor statistics"><p>May we count your visit with Google Analytics? It helps us see which pages are useful.</p><div><button type="button" onClick={() => choose("yes")}>Allow</button><button type="button" onClick={() => choose("no")}>No thanks</button></div></section>}
    </>
  );
}

export function ViewItem({ slug, name, priceCents }: { slug: string; name: string; priceCents: number }) {
  useEffect(() => track("view_item", [{ slug, name, priceCents, qty: 1 }]), [slug, name, priceCents]);
  return null;
}

/** Counts a paid order once, even if the page is refreshed. */
export function Purchase({ number, shippingCents, items }: { number: string; shippingCents: number; items: { slug: string; name: string; priceCents: number; qty: number }[] }) {
  useEffect(() => {
    const key = `lf-counted-${number}`;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch {}
    track("purchase", items, { transaction_id: number, shipping: shippingCents / 100 });
  }, [number, shippingCents, items]);
  return null;
}
