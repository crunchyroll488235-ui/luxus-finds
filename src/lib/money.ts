import { store } from "@/data/store";
const f = new Intl.NumberFormat("en-US", { style: "currency", currency: store.currency });
export const money = (cents: number) => f.format(cents / 100);
