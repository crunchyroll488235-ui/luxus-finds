import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Crumbs";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { collection } from "@/data/collections";
import { guide, guides } from "@/data/guides";
import { getProducts } from "@/lib/products";
import { article, breadcrumbs, graph, pageMeta, type Crumb } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guide((await params).slug);
  return g ? pageMeta({ title: g.seoTitle, description: g.description, path: `/guides/${g.slug}`, image: `/og/${g.slug}.jpg`, imageAlt: g.image.alt, type: "article", published: g.published, modified: g.updated }) : {};
}

export default async function GuidePage({ params }: Props) {
  const g = guide((await params).slug);
  if (!g) notFound();
  const all = await getProducts();
  const trail: Crumb[] = [["Guides", "/guides"], [g.title, `/guides/${g.slug}`]];
  const date = new Date(`${g.updated}T12:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
  return (
    <article className="page guide">
      <JsonLd data={graph(article({ title: g.title, description: g.description, path: `/guides/${g.slug}`, image: g.image.src, published: g.published, updated: g.updated }), breadcrumbs(trail))} />
      <div className="wrap">
        <Crumbs trail={trail} />
        <h1 className="t2">{g.title}</h1>
        <p className="small byline">By Luxus Finds. Updated <time dateTime={g.updated}>{date}</time>. {g.minutes} minute read.</p>
        <figure className="guidepic"><Image src={g.image.src} alt={g.image.alt} width={1600} height={900} sizes="(max-width: 1520px) 92vw, 1400px" preload fetchPriority="high" /><figcaption className="small">{g.image.note}</figcaption></figure>
        <div className="prose guidebody">
          <p className="lead">{g.lead}</p>
          {g.sections.map((s) => <section key={s.heading}><h2>{s.heading}</h2>{s.body}</section>)}
          {g.faqs && <section><h2>Quick questions</h2>{g.faqs.map(([q, a]) => <details className="qa" key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>}
          <p>More on this: {g.collections.flatMap((s, i) => { const c = collection(s); return c ? [i ? ", " : "", <Link key={s} href={`/collections/${s}`}>{c.heading.toLowerCase()}</Link>] : []; })}.</p>
        </div>
      </div>
      <section className="related"><div className="wrap"><h2 className="t2">The tools in this guide</h2><div className="grid small">{g.products.flatMap((s) => { const p = all.find((x) => x.slug === s); return p ? [<ProductCard key={s} p={p} as="h3" />] : []; })}</div></div></section>
    </article>
  );
}
