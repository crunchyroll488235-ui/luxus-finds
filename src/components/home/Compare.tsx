"use client";
import Link from "next/link";
import { useRef } from "react";
import { span, useScrub } from "@/lib/motion";

const sticky = ["Peel a sheet.", "Roll.", "Tear it off.", "Throw it away.", "Peel another.", "Buy more."];
const ours = ["Roll.", "Open.", "Empty."];

/** The comparison is the length of the list. Sticky-sheet steps are crossed out as you scroll. */
export function Compare() {
  const root = useRef<HTMLElement>(null);
  useScrub(root, (p) => root.current?.querySelectorAll<HTMLElement>("[data-strike] li").forEach((li, i) => li.style.setProperty("--s", String(span(p, i / 7.5, (i + 1.4) / 7.5)))), { start: "top 62%", end: "bottom 88%", rest: 1 });
  return (
    <section ref={root} className="compare" data-ground="white" aria-label="Sticky sheets compared with the roller">
      <div className="wrap">
        <div data-strike><h2 className="t4">With sticky sheets</h2><ol>{sticky.map((s) => <li key={s} className="t2"><span>{s}</span></li>)}</ol></div>
        <div><h2 className="t4">With the roller</h2><ol>{ours.map((s) => <li key={s} className="t2">{s}</li>)}</ol><p style={{ marginTop: 28 }}><Link href="/guides/reusable-pet-hair-remover-vs-lint-roller" className="link">Reusable pet hair remover vs lint roller: the full comparison</Link></p></div>
      </div>
    </section>
  );
}
