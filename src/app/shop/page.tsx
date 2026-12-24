import Link from "next/link";
import { ShopBrowser } from "@/components/ShopBrowser";
import { Crumbs } from "@/components/Crumbs";
import { JsonLd } from "@/components/JsonLd";
import { collections } from "@/data/collections";
import { getProducts } from "@/lib/products";
import { breadcrumbs, graph, itemList, pageMeta, type Crumb } from "@/lib/seo";

const description = "Every Luxus Finds pet hair remover in one place: the self-cleaning roller, the detailing scraper, the grooming glove, and the kit with all three. No refills.";
const trail: Crumb[] = [["Shop", "/shop"]];
export const metadata = pageMeta({ title: "Reusable Pet Hair Removers", description, path: "/shop", image: "/og/shop.jpg", imageAlt: "Roller, detailing scraper and grooming glove by Luxus Finds" });
export const revalidate = 60;

export default async function Shop() {
  const products = await getProducts();
  return (
    <div className="shop wrap">
      <JsonLd data={graph(itemList("Reusable pet hair removers", "/shop", description, products), breadcrumbs(trail))} />
      <Crumbs trail={trail} />
      <h1 className="t1">Pet hair removers</h1>
      <p className="lead shoplead">Three reusable tools, sold one by one or together. The roller is for wide, soft surfaces like couches and beds. The detailing scraper loosens hair from carpet and car mats. The glove catches it while it's still on your pet.</p>
      <ShopBrowser products={products} />
      <section className="places2" aria-labelledby="by-place"><h2 id="by-place" className="t3">Shop by where the hair is</h2><ul>{collections.map((c) => <li key={c.slug}><Link href={`/collections/${c.slug}`} className="link">{c.name}</Link></li>)}</ul></section>
    </div>
  );
}
