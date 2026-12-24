/**
 * Everything the owner still has to confirm lives here.
 * While `pricesConfirmed` is false the shop shows a "Sample price" note, hides itself
 * from search engines, and refuses to take live card payments.
 */
export const store = {
  name: "Luxus Finds",
  legalName: "Luxus Finds LLC",
  region: "Massachusetts, USA",
  tagline: "Less fur. More cuddles.",
  currency: "USD",
  pricesConfirmed: false,

  /** Set to an address to show it on the contact page and footer. */
  supportEmail: null as string | null,

  /** Flat shipping in cents. `null` means not decided, and blocks live payments. */
  shippingCents: null as number | null,
  /** ISO country codes you ship to. Used by the checkout form. */
  shipsTo: ["US"],
  deliveryEstimate: null as string | null,
  returnsWindowDays: null as number | null,
};

export const readyForLivePayments = () =>
  store.pricesConfirmed && store.shippingCents !== null && store.supportEmail !== null;
