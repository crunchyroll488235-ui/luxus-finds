import { store } from "@/data/store";
type Line = { slug: string; name: string; qty: number; priceCents: number };
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }

const KEY = "lf-stats", ID = process.env.NEXT_PUBLIC_GA_ID;
export const consent = {
  read: () => { try { return localStorage.getItem(KEY); } catch { return "no"; } },
  save: (v: "yes" | "no") => { try { localStorage.setItem(KEY, v); } catch {} },
};

let from: string | undefined;
/** An order's address is private to the customer, so its id never leaves this site. */
const hide = (url: string) => url.replace(/\/order\/.*/, "/order");

/** Opens the queue Google Analytics reads from. Only after the visitor agreed, and only with a measurement id. */
export function gtag(...args: unknown[]) {
  if (!ID || consent.read() !== "yes") return;
  if (!window.gtag) {
    window.dataLayer = [];
    // Google's script needs the real "arguments" object, not an array.
    window.gtag = function () { window.dataLayer!.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ID, { send_page_view: false });
  }
  window.gtag("set", { page_location: hide(location.href), page_referrer: from ?? hide(document.referrer) });
  window.gtag(...args);
}

/** Pages change without a full reload, so each view is sent by hand, with the page before it as the referrer. */
export function pageView() {
  gtag("event", "page_view", { page_path: hide(location.pathname), page_title: document.title });
  from = hide(location.href);
}

/** Google Analytics 4 shop events. "value" is goods only, as GA4 asks: shipping goes in its own field. */
export function track(event: "view_item" | "add_to_cart" | "begin_checkout" | "purchase", lines: Line[], extra: Record<string, unknown> = {}) {
  gtag("event", event, {
    currency: store.currency, value: lines.reduce((n, l) => n + l.qty * l.priceCents, 0) / 100,
    items: lines.map((l) => ({ item_id: l.slug, item_name: l.name, item_brand: store.name, price: l.priceCents / 100, quantity: l.qty })), ...extra,
  });
}
