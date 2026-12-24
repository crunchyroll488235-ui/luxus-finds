"use client";
import { useState, type FormEvent } from "react";
import { Btn } from "./Btn";

export function Newsletter() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setState("busy"); setError("");
    try {
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setState("done");
    } catch (err) { setState("idle"); setError(err instanceof Error && err.message ? err.message : "That didn't go through. Please try again."); }
  }
  return (
    <section className="news" aria-labelledby="news-title">
      <h2 className="t2" id="news-title">Fur-free news, now and then.</h2>
      {state === "done" ? <p className="lead" role="status">You're on the list. Give your pet a scratch from us.</p> : (
        <form onSubmit={submit} noValidate>
          <div className="join">
            <div className="field"><label htmlFor="news-email">Email</label><input id="news-email" name="email" type="email" autoComplete="email" required aria-invalid={!!error} aria-describedby={error ? "news-err" : undefined} /></div>
            <Btn type="submit" disabled={state === "busy"} style={{ alignSelf: "end" }}>Sign up</Btn>
          </div>
          {error && <p className="err" id="news-err" role="alert">{error}</p>}
          <p className="small">New products and restocks. Leave whenever you like.</p>
        </form>
      )}
    </section>
  );
}
