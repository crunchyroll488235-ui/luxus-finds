import { store } from "@/data/store";
import { money } from "@/lib/money";
export const Price = ({ cents, big }: { cents: number; big?: boolean }) => (
  <span className="price">{big ? <strong className="t3">{money(cents)}</strong> : money(cents)}{!store.pricesConfirmed && <span className="sample">&ensp;Sample price</span>}</span>
);
