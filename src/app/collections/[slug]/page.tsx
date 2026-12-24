import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Crumbs";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { collection, collections } from "@/data/collections";
import { guide } from "@/data/guides";
import { getProducts } from "@/lib/products";
import { breadcrumbs, graph, itemList, pageMeta, type Crumb } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => collections.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = collection((await params).slug);
  return c ? pageMeta({ title: c.title, description: c.description, path: `/collections/${c.slug}`, image: `/og/${c.slug}.jpg`, imageAlt: c.image.alt }) : {};
}

export default async function CollectionPage({ params }: Props) {
  const c = collection((await params).slug);
  if (!c) notFound();
  const all = await getProducts();
  const picks = c.picks.flatMap(([slug, why]) => { const p = all.find((x) => x.slug === slug); return p ? [{ p, why }] : []; });
  const trail: Crumb[] = [["Shop", "/shop"], [c.name, `/collections/${c.slug}`]];
  return (
    <article className="shop collection">
      <JsonLd data={graph(itemList(c.heading, `/collections/${c.slug}`, c.description, picks.map((x) => x.p)), breadcrumbs(trail))} />
      <div className="wrap">
        <Crumbs trail={trail} />
        <h1 className="t1">{c.heading}</h1>
        <div className="collectiontop">
          <div className="prose">{c.intro.map((t) => <p className="lead" key={t}>{t}</p>)}</div>
          <figure><Image src={c.image.src} alt={c.image.alt} width={1100} height={830} sizes="(max-width: 900px) 100vw, 45vw" preload fetchPriority="high" /><figcaption className="small">Illustration</figcaption></figure>
        </div>
        <div className="grid">{picks.map(({ p, why }) => <ProductCard key={p.slug} p={p} why={why} />)}</div>
      </div>
      <section className="feats" data-ground="white"><div className="wrap">{c.tips.map((t) => <div key={t.title}><h2 className="t4">{t.title}</h2><p>{t.text}</p></div>)}</div></section>
      <section className="onward"><div className="wrap">
        <div><h2 className="t3">Read before you start</h2><ul>{c.guides.flatMap((s) => { const g = guide(s); return g ? [<li key={s}><Link href={`/guides/${s}`} className="link">{g.title}</Link></li>] : []; })}</ul></div>
        <div><h2 className="t3">Other places hair ends up</h2><ul>{collections.filter((x) => x !== c).map((x) => <li key={x.slug}><Link href={`/collections/${x.slug}`} className="link">{x.name}</Link></li>)}<li><Link href="/shop" className="link">All pet hair removers</Link></li></ul></div>
      </div></section>
    </article>
  );
}
