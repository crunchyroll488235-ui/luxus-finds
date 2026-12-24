"use client";
import { useRef, useState, type FormEvent } from "react";
import { contactMessage, type FieldErrors } from "@/lib/validate";
import { Btn } from "./Btn";

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const fail = (e: FieldErrors) => { setErrors(e); requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()); };
  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.currentTarget));
    const checked = contactMessage(data);
    setProblem("");
    if ("errors" in checked) return fail(checked.errors);
    setErrors({}); setState("busy");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const res = await r.json();
      if (r.ok) return setState("done");
      setState("idle"); setProblem(res.error); if (res.errors) fail(res.errors);
    } catch { setState("idle"); setProblem("Your message didn't go through. Please try again."); }
  }
  if (state === "done") return <div className="prose" role="status"><p className="t2">Got it, thank you.</p><p className="lead">Your message is saved and we'll reply by email.</p></div>;
  const err = (n: string) => errors[n] && <p className="err" id={`${n}-err`}>{errors[n]}</p>;
  const a = (n: string) => ({ id: n, name: n, "aria-invalid": !!errors[n], "aria-describedby": errors[n] ? `${n}-err` : undefined });
  return (
    <form ref={form} onSubmit={submit} noValidate className="checkout">
      <div className="field"><label htmlFor="name">Your name</label><input {...a("name")} autoComplete="name" />{err("name")}</div>
      <div className="field"><label htmlFor="email">Email</label><input {...a("email")} type="email" autoComplete="email" />{err("email")}</div>
      <div className="field"><label htmlFor="topic">About</label><select id="topic" name="topic"><option>A product</option><option>An order</option><option>Shipping or returns</option><option>Something else</option></select></div>
      <div className="field"><label htmlFor="body">Message</label><textarea {...a("body")} />{err("body")}</div>
      {problem && <p className="err" role="alert">{problem}</p>}
      <Btn type="submit" disabled={state === "busy"}>Send message</Btn>
    </form>
  );
}
