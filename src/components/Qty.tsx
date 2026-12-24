import { MAX_QTY } from "@/lib/cart-types";

export function Qty({ value, stock, min = 1, name, onChange }: { value: number; stock: number; min?: number; name: string; onChange: (n: number) => void }) {
  const max = Math.min(MAX_QTY, stock);
  return (
    <div className="qty" role="group" aria-label={`Quantity of ${name}`}>
      <button type="button" aria-label="One fewer" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
