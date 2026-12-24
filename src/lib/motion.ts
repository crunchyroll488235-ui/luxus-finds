"use client";
import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { calm } from "./petals";

/**
 * Calls `draw(progress)` from 0 to 1 while a tall section scrolls past its sticky child.
 * Visitors who prefer reduced motion get `draw(rest)` once and no scroll work.
 */
export function useScrub(ref: RefObject<HTMLElement | null>, draw: (p: number) => void, { rest = 1, start = "top top", end = "bottom bottom", smooth = 0.5 } = {}) {
  const latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (calm()) { latest.current(rest); return; }
    gsap.registerPlugin(ScrollTrigger);
    const state = { p: 0 };
    latest.current(0);
    const tween = gsap.to(state, { p: 1, ease: "none", onUpdate: () => latest.current(state.p), scrollTrigger: { trigger: el, start, end, scrub: smooth, onRefresh: () => latest.current(state.p) } });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, [ref, rest, start, end, smooth]);
}

/** Pauses costly work when a section is off screen. */
export function useVisible(ref: RefObject<HTMLElement | null>, change: (visible: boolean) => void, margin = "0px") {
  const latest = useRef(change);
  latest.current = change;
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => latest.current(e.isIntersecting), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
}

export const span = (p: number, from: number, to: number) => Math.min(1, Math.max(0, (p - from) / (to - from)));
export const ease = (t: number) => t * t * (3 - 2 * t);
