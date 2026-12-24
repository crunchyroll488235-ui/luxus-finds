"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ease, span, useScrub } from "@/lib/motion";

export function Intro() {
  const root = useRef<HTMLElement>(null);
  const pic = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useScrub(root, (p) => {
    if (pic.current) pic.current.style.setProperty("--open", String(ease(span(p, 0.08, 0.5))));
    if (inner.current) inner.current.style.transform = `translate3d(0, ${(0.5 - p) * 9}%, 0) scale(${1.2 - p * 0.1})`;
  }, { start: "top 90%", end: "bottom 60%", rest: 1 });
  return (
    <section ref={root} className="intro" data-ground="putty">
      <div className="wrap">
        <div ref={pic} className="intropic"><div ref={inner}><Image src="/img/pet-hair-roller-couch-dog-and-cat.webp" alt="Illustration: a woman rolling a couch clean beside a golden retriever and a tabby cat" width={1884} height={1834} sizes="(max-width: 900px) 100vw, 58vw" /></div></div>
        <div className="introtext">
          <h2 className="t2">Keep the pets. Lose the fur.</h2>
          <p className="lead">Love a dog or a cat and you share your couch, your coat and your car with their hair. Luxus Finds makes a few good tools for that, built to be kept rather than peeled off and thrown away.</p>
          <Link href="/about" className="link">About Luxus Finds</Link>
        </div>
      </div>
    </section>
  );
}
