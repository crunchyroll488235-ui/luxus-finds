import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { Crumbs } from "@/components/Crumbs";
import { Film } from "@/components/Film";
import { JsonLd } from "@/components/JsonLd";
import { ViewItem } from "@/components/Analytics";
import { Gallery } from "@/components/Gallery";
import { Price } from "@/components/Price";
import { ProductCard } from "@/components/ProductCard";
import { catalogue } from "@/data/catalogue";
import { collection } from "@/data/collections";
import { films } from "@/data/films";
import { guide } from "@/data/guides";
import { breadcrumbs, graph, pageMeta, product, video, type Crumb } from "@/lib/seo";
import { getProduct, getProducts } from "@/lib/products";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 60;
export const generateStaticParams = () => catalogue.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? pageMeta({ ...p.seo, path: `/products/${p.slug}`, image: `/og/${p.slug}.jpg`, imageAlt: p.photos[0].alt }) : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const related = (await getProducts()).filter((x) => p.related.includes(x.slug));
  const trail: Crumb[] = [["Shop", "/shop"], [p.name, `/products/${p.slug}`]];
  const film = p.film && films[p.film];
  return (
    <>
      <JsonLd data={graph(product(p), breadcrumbs(trail), film && video(film.schema))} />
      <ViewItem slug={p.slug} name={p.name} priceCents={p.priceCents} />
      <article className="pdp" data-ground="putty">
        <Gallery photos={p.photos} name={p.name} />
        <div className="info">
          <Crumbs trail={trail} />
          <h1 className="t2">{p.name}</h1>
          <p className="t4">{p.line}</p>
          <Price cents={p.priceCents} big />
          <p className="lead">{p.description}</p>
          <AddToCart slug={p.slug} name={p.name} stock={p.stock} priceCents={p.priceCents} />
          <dl className="details">{p.details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </article>

      <section className="feats" data-ground="white"><div className="wrap">
        {p.features.map((f) => <div key={f.title}><h2 className="t3">{f.title}</h2><p className="lead">{f.text}</p></div>)}
      </div></section>

      <section className="how" id="film" data-ground={p.film ? "black" : "violet"} data-film={p.film || undefined}><div className="wrap">
        {p.film && <Film id={p.film} />}
        <div><h2 className="t2">How to use it</h2><ol>{p.steps.map((s, i) => <li key={s}><span className="t3" aria-hidden="true">{i + 1}</span><p className="lead">{s}</p></li>)}</ol></div>
      </div></section>

      <section className="more" data-ground="white"><div className="wrap">
        <div className="prose"><h2 className="t2">About {p.short.toLowerCase()}</h2>{p.about.map((t) => <p className="lead" key={t}>{t}</p>)}
          <ul className="onlinks">{p.collections.flatMap((x) => { const c = collection(x); return c ? [<li key={x}><Link href={`/collections/${x}`} className="link">{c.heading}</Link></li>] : []; })}{p.guides.flatMap((x) => { const g = guide(x); return g ? [<li key={x}><Link href={`/guides/${x}`} className="link">{g.title}</Link></li>] : []; })}</ul></div>
        <div><h2 className="t4">Good to know</h2>{p.faqs.map(([q, a]) => <details className="qa" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div></section>

      <section className="related" data-ground="putty"><div className="wrap">
        <h2 className="t2">Goes with</h2>
        <div className="grid small">{related.map((x) => <ProductCard key={x.slug} p={x} as="h3" />)}</div>
      </div></section>
    </>
  );
}
