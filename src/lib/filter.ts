import type { Product } from "@/data/catalogue";

export const sorts = { featured: "Our order", "price-up": "Price, low to high", "price-down": "Price, high to low", name: "Name, A to Z" } as const;
export type Sort = keyof typeof sorts;
export type Filters = { q: string; type: string; sort: Sort; stock: boolean };

export function filterProducts(products: Product[], f: Filters) {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = products.filter((p) => {
    const text = [p.name, p.short, p.line, p.description, ...p.features.flatMap((x) => [x.title, x.text]), ...p.details.flat()].join(" ").toLowerCase();
    return words.every((w) => text.includes(w)) && (f.type === "all" || p.category === f.type) && (!f.stock || p.stock > 0);
  });
  const by: Record<Sort, (a: Product, b: Product) => number> = {
    featured: (a, b) => a.featured - b.featured, "price-up": (a, b) => a.priceCents - b.priceCents, "price-down": (a, b) => b.priceCents - a.priceCents, name: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(by[f.sort]);
}

