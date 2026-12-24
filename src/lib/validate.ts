export type FieldErrors = Record<string, string>;
export type CheckoutDetails = { email: string; name: string; address: { line1: string; line2: string; city: string; state: string; zip: string; country: string } };

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const isEmail = (v: string) => v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function checkoutDetails(input: unknown, countries: string[]): { ok: CheckoutDetails } | { errors: FieldErrors } {
  const b = (input ?? {}) as Record<string, unknown>;
  const d: CheckoutDetails = {
    email: text(b.email, 254).toLowerCase(), name: text(b.name, 120),
    address: { line1: text(b.line1), line2: text(b.line2), city: text(b.city, 100), state: text(b.state, 60), zip: text(b.zip, 12), country: text(b.country, 2).toUpperCase() },
  };
  const e: FieldErrors = {};
  if (!isEmail(d.email)) e.email = "Enter an email address, like name@example.com";
  if (d.name.length < 2) e.name = "Enter your full name";
  if (!d.address.line1) e.line1 = "Enter your street address";
  if (!d.address.city) e.city = "Enter your city";
  if (!d.address.state) e.state = "Enter your state";
  if (d.address.country === "US" ? !/^\d{5}(-\d{4})?$/.test(d.address.zip) : !d.address.zip) e.zip = "Enter a 5-digit ZIP code";
  if (!countries.includes(d.address.country)) e.country = "Choose a country we ship to";
  return Object.keys(e).length ? { errors: e } : { ok: d };
}

export function contactMessage(input: unknown): { ok: { name: string; email: string; topic: string; body: string } } | { errors: FieldErrors } {
  const b = (input ?? {}) as Record<string, unknown>;
  const m = { name: text(b.name, 120), email: text(b.email, 254).toLowerCase(), topic: text(b.topic, 60) || "Something else", body: text(b.body, 4000) };
  const e: FieldErrors = {};
  if (m.name.length < 2) e.name = "Tell us your name";
  if (!isEmail(m.email)) e.email = "Enter an email address, like name@example.com";
  if (m.body.length < 10) e.body = "Write a little more so we can help";
  return Object.keys(e).length ? { errors: e } : { ok: m };
}
