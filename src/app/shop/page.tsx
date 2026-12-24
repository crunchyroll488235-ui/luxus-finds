import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductCard } from "@/components/ProductCard";
import { ShopBrowser } from "@/components/ShopBrowser";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Shop", description: "The Pet Hair Control Kit, and each of its three tools." };
export const revalidate = 60;

export default async function Shop() {
  const products = await getProducts();
  return (
    <div className="shop wrap">
      <h1 className="t1">The shop</h1>
      <Suspense fallback={<div className="grid">{products.map((p) => <ProductCard key={p.slug} p={p} />)}</div>}><ShopBrowser products={products} /></Suspense>
    </div>
  );
}
