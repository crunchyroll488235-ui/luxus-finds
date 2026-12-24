/** The five petals of the Luxus Finds mark, traced from the logo in a 1024 unit square. */
export const BUD = "M511 406C535 422 582 500 582 567C582 625 550 655 512 669C474 655 440 625 440 567C440 500 486 422 511 406Z";
export const WING = "M198 255C310 270 415 355 475 451C515 517 552 610 552 640C540 655 527 662 512 669C480 687 430 697 385 696C235 696 141 590 141 465C141 390 160 320 192 260Q195 255 198 255Z";
export const LOW = "M277 940C250 885 236 830 236 790C236 660 375 568 520 568C541 625 552 670 552 715C552 855 450 946 335 946Q300 946 277 940Z";
export const PETALS: { d: string; flip?: number }[] = [{ d: BUD }, { d: WING }, { d: WING, flip: 1021 }, { d: LOW }, { d: LOW, flip: 1025 }];

const NS = "http://www.w3.org/2000/svg";
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const out = (t: number) => 1 - (1 - clamp(t)) ** 3;
let host: SVGSVGElement | null = null;
let serial = 0;

export const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The Petal move. Clips an element to the logo's petals, which first open as the mark
 * and then grow until they cover it. `set(0)` hides the element, `set(1)` shows all of it.
 */
export function petalClip(el: HTMLElement) {
  if (!host) {
    host = document.createElementNS(NS, "svg");
    host.setAttribute("style", "position:absolute;width:0;height:0");
    host.setAttribute("aria-hidden", "true");
    document.body.append(host);
  }
  const clip = document.createElementNS(NS, "clipPath");
  clip.id = `petals-${++serial}`;
  clip.setAttribute("clipPathUnits", "objectBoundingBox");
  const paths = PETALS.map((p) => {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", p.d);
    clip.append(path);
    return path;
  });
  host.append(clip);
  const url = `url(#${clip.id})`;

  return {
    set(t: number, cx = 0.5, cy = 0.5) {
      if (t >= 1) { el.style.clipPath = "none"; el.style.visibility = "visible"; return; }
      if (t <= 0) { el.style.visibility = "hidden"; return; }
      const w = el.offsetWidth || 1, h = el.offsetHeight || 1;
      const far = Math.hypot(Math.max(cx, 1 - cx) * w, Math.max(cy, 1 - cy) * h);
      paths.forEach((path, i) => {
        const k = clamp(t * 1.24 - i * 0.05);
        const size = (out(k / 0.5) * 0.24 * Math.min(w, h) + (Math.max(0, k - 0.42) / 0.58) ** 2 * far * 6) / 1024;
        const turn = (1 - out(k)) * (i % 2 ? 30 : -30);
        const { flip } = PETALS[i];
        path.setAttribute("transform", `translate(${cx} ${cy}) scale(${size / w} ${size / h}) rotate(${turn}) translate(-512 -640)${flip ? ` matrix(-1 0 0 1 ${flip} 0)` : ""}`);
      });
      el.style.visibility = "visible";
      if (el.style.clipPath !== url) el.style.clipPath = url;
    },
    remove() { clip.remove(); if (el.style.clipPath.includes(clip.id)) el.style.clipPath = "none"; },
  };
}

/** Plays the Petal move over time. Returns a cancel function. */
export function bloomIn(el: HTMLElement, { cx = 0.5, cy = 0.5, ms = 1100, done }: { cx?: number; cy?: number; ms?: number; done?: () => void } = {}) {
  if (calm()) { el.style.clipPath = "none"; el.style.visibility = "visible"; done?.(); return () => {}; }
  const clip = petalClip(el);
  let raf = 0, start = 0;
  clip.set(0.001, cx, cy);
  const step = (now: number) => {
    start ||= now;
    const t = Math.min(1, (now - start) / ms);
    clip.set(t, cx, cy);
    if (t < 1) raf = requestAnimationFrame(step);
    else { clip.remove(); done?.(); }
  };
  raf = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(raf); clip.remove(); };
}
