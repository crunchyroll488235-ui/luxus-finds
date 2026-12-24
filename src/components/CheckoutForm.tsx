"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { money } from "@/lib/money";
import { checkoutDetails, type FieldErrors } from "@/lib/validate";
import { track } from "@/lib/track";
import { Btn } from "./Btn";
import { useCart } from "./CartProvider";
import { EmptyCart } from "./CartLines";

export function CheckoutForm({ mode, countries, shippingCents }: { mode: "live" | "test"; countries: string[]; shippingCents: number | null }) {
  const { cart, ready, empty } = useCart();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const names = new Intl.DisplayNames(["en"], { type: "region" });

  const fail = (e: FieldErrors) => { setErrors(e); requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()); };
  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.currentTarget));
    setProblem("");
    const checked = checkoutDetails(data, countries);
    if ("errors" in checked) return fail(checked.errors);
    setErrors({}); setBusy(true);
    track("begin_checkout", cart.lines);
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const res = await r.json();
      if (!r.ok) { setBusy(false); setProblem(res.error); if (res.errors) fail(res.errors); return; }
      if (res.url.startsWith("/")) { router.push(res.url); empty(); } else window.location.assign(res.url);
    } catch { setBusy(false); setProblem("We couldn't reach the shop. Check your connection and try again."); }
  }
  const field = (name: string, label: string, props: Record<string, string | boolean> = {}) => (
    <div className="field" data-name={name}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-err` : undefined} {...props} />
      {errors[name] && <p className="err" id={`${name}-err`}>{errors[name]}</p>}
    </div>
  );

  if (!cart.count && !busy) return ready ? <EmptyCart /> : <p className="lead" role="status">Fetching your cart…</p>;
  return (
    <div className="split">
      <form ref={form} onSubmit={submit} noValidate className="checkout">
        {mode === "test" && <p className="notice"><strong>Test checkout.</strong> The order is saved so you can try the whole journey. No card is asked for and nothing is charged.</p>}
        <h2 className="t3">Where should it go?</h2>
        {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
        {field("name", "Full name", { autoComplete: "name" })}
        {field("line1", "Street address", { autoComplete: "address-line1" })}
        {field("line2", "Apartment or suite (optional)", { autoComplete: "address-line2" })}
        <div className="three">{field("city", "City", { autoComplete: "address-level2" })}{field("state", "State", { autoComplete: "address-level1" })}{field("zip", "ZIP code", { autoComplete: "postal-code", inputMode: "numeric" })}</div>
        <div className="field"><label htmlFor="country">Country</label><select id="country" name="country" defaultValue={countries[0]} autoComplete="country">{countries.map((c) => <option key={c} value={c}>{names.of(c)}</option>)}</select>{errors.country && <p className="err">{errors.country}</p>}</div>
        {problem && <p className="err" role="alert">{problem}</p>}
        <Btn type="submit" full disabled={busy}>{busy ? "One moment…" : mode === "live" ? "Continue to payment" : "Place test order"}</Btn>
      </form>
      <aside data-ground="violet">
        <h2 className="t3">Your order</h2>
        <ul className="mini">{cart.lines.map((l) => <li key={l.slug}><span>{l.qty} × {l.name}</span><span className="price">{money(l.qty * l.priceCents)}</span></li>)}</ul>
        <div className="sum"><span>Shipping</span><span>{shippingCents === null ? "Not set yet" : money(shippingCents)}</span></div>
        <div className="sum"><span>{shippingCents === null ? "Subtotal" : "Total"}</span><strong className="price">{money(cart.subtotalCents + (shippingCents ?? 0))}</strong></div>
      </aside>
    </div>
  );
}
