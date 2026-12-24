import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { Film } from "@/components/Film";
import { Gallery } from "@/components/Gallery";
import { Price } from "@/components/Price";
import { ProductCard } from "@/components/ProductCard";
import { catalogue } from "@/data/catalogue";
import { store } from "@/data/store";
import { siteUrl } from "@/lib/orders";
import { getProduct, getProducts } from "@/lib/products";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 60;
export const generateStaticParams = () => catalogue.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description, alternates: { canonical: `/products/${p.slug}` } } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const related = (await getProducts()).filter((x) => p.related.includes(x.slug));
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, image: p.photos.map((x) => siteUrl() + x.src), brand: { "@type": "Brand", name: store.name },
    // Search engines only see a price once the owner has confirmed it.
    ...(store.pricesConfirmed && { offers: { "@type": "Offer", price: (p.priceCents / 100).toFixed(2), priceCurrency: store.currency, availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}`, url: `${siteUrl()}/products/${p.slug}` } }),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <article className="pdp" data-ground="putty">
        <Gallery photos={p.photos} name={p.name} />
        <div className="info">
          <h1 className="t2">{p.name}</h1>
          <p className="t4">{p.line}</p>
          <Price cents={p.priceCents} big />
          <p className="lead">{p.description}</p>
          <AddToCart slug={p.slug} name={p.name} stock={p.stock} />
          <dl className="details">{p.details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </article>

      <section className="feats" data-ground="white"><div className="wrap">
        {p.features.map((f) => <div key={f.title}><h2 className="t3">{f.title}</h2><p className="lead">{f.text}</p></div>)}
      </div></section>

      <section className="how" data-ground={p.film ? "black" : "violet"} data-film={p.film || undefined}><div className="wrap">
        {p.film && <Film id={p.film} />}
        <div><h2 className="t2">How to use it</h2><ol>{p.steps.map((s, i) => <li key={s}><span className="t3" aria-hidden="true">{i + 1}</span><p className="lead">{s}</p></li>)}</ol></div>
      </div></section>

      <section className="related" data-ground="putty"><div className="wrap">
        <h2 className="t2">Goes with</h2>
        <div className="grid small">{related.map((x) => <ProductCard key={x.slug} p={x} as="h3" />)}</div>
      </div></section>
    </>
  );
}
