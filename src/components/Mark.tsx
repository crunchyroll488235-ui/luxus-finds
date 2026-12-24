import { useId } from "react";
import { PETALS } from "@/lib/petals";

const flipBy = (flip?: number) => (flip ? `matrix(-1 0 0 1 ${flip} 0)` : undefined);

/** The butterfly as printed on the box: solid petals, with the overlaps drawn as fine lines. */
export function Mark({ line = 7, label, className }: { line?: number; label?: string; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="130 245 761 711" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        {PETALS.map((_, i) => (
          <clipPath id={`${id}${i}`} key={i}>{PETALS.map((p, j) => j !== i && <path key={j} d={p.d} transform={flipBy(p.flip)} />)}</clipPath>
        ))}
      </defs>
      {PETALS.map((p, i) => <g key={i} transform={flipBy(p.flip)}><path className="petal" data-petal={i} d={p.d} fill="currentColor" /></g>)}
      {line > 0 && PETALS.map((p, i) => (
        <g key={i} clipPath={`url(#${id}${i})`}><path d={p.d} transform={flipBy(p.flip)} fill="none" stroke="var(--cut, var(--ground))" strokeWidth={line} /></g>
      ))}
    </svg>
  );
}

/** Cart symbol: one petal fills for each item, up to five. */
export function Bud({ filled }: { filled: number }) {
  return (
    <svg viewBox="130 245 761 711" aria-hidden="true" className="bud">
      {PETALS.map((p, i) => <path key={i} d={p.d} transform={flipBy(p.flip)} data-on={i < filled || undefined} />)}
    </svg>
  );
}

export const Wordmark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 944 236" fill="currentColor" aria-hidden="true"><use href="/brand.svg#word" width="944" height="236" /></svg>
);
