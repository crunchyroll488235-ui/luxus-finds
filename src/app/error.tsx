"use client";
import { Btn } from "@/components/Btn";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <article className="page"><div className="wrap" style={{ display: "grid", gap: 26, justifyItems: "start" }}><h1 className="t1">Something snagged.</h1><p className="lead">The page didn't load. Your cart is safe.</p><Btn onClick={reset}>Try again</Btn></div></article>;
}
