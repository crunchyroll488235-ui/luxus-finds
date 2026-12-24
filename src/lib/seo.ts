import type { Metadata } from "next";
import type { Product } from "@/data/catalogue";
import { store } from "@/data/store";
import { absolute, indexable, siteUrl } from "./site";

type PageMeta = { title: string; description: string; path: string; image?: string; imageAlt?: string; type?: "website" | "article"; published?: string; modified?: string; index?: boolean };

/** One place that writes title, description, canonical, Open Graph and X card, so no page can forget one. */
export function pageMeta({ title, description, path, image = "/og/home.jpg", imageAlt = "Luxus Finds pet hair tools", type = "website", published, modified, index = true }: PageMeta): Metadata {
  const full = `${title} | ${store.name}`;
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt }];
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: store.name, locale: store.locale.replace("-", "_"), images, ...(type === "article" ? { type, publishedTime: published, modifiedTime: modified, authors: [store.name] } : { type }) },
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
    robots: index && indexable() ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } } : { index: false, follow: true },
  };
}

/* ---------- Structured data. Every value below is also visible on the page it describes. ---------- */

const org = () => `${siteUrl()}/#organization`;
type Json = Record<string, unknown>;
export const graph = (...nodes: (Json | null | undefined)[]) => ({ "@context": "https://schema.org", "@graph": nodes.filter(Boolean) });

export const organization = (): Json => ({
  "@type": "Organization", "@id": org(), name: store.name, legalName: store.legalName, url: siteUrl(), slogan: store.tagline,
  logo: { "@type": "ImageObject", url: absolute("/logo.png"), width: 512, height: 512 },
  address: { "@type": "PostalAddress", addressRegion: "MA", addressCountry: "US" },
  ...(store.profiles.length && { sameAs: store.profiles }),
  ...(store.supportEmail && { email: store.supportEmail, contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: store.supportEmail } }),
});

export const website = (): Json => ({ "@type": "WebSite", "@id": `${siteUrl()}/#website`, url: siteUrl(), name: store.name, inLanguage: store.locale, publisher: { "@id": org() } });

export type Crumb = [name: string, path: string];
export const breadcrumbs = (crumbs: Crumb[]): Json => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as Crumb, ...crumbs].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
});

export const itemList = (name: string, path: string, description: string, products: Product[]): Json => ({
  "@type": "CollectionPage", "@id": absolute(path), url: absolute(path), name, description, isPartOf: { "@id": `${siteUrl()}/#website` },
  mainEntity: { "@type": "ItemList", numberOfItems: products.length, itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(`/products/${p.slug}`), name: p.name })) },
});

/**
 * Offers appear only once prices are confirmed. Shipping and returns are added when they are set in
 * src/data/store.ts. Ratings are never written here: there are no genuine reviews yet.
 */
export function product(p: Product): Json {
  const url = absolute(`/products/${p.slug}`);
  return {
    "@type": "Product", "@id": `${url}#product`, url, name: p.name, description: p.description, image: p.photos.filter((x) => x.note !== "Illustration").map((x) => absolute(x.src)),
    brand: { "@type": "Brand", name: store.name }, category: "Animals & Pet Supplies > Pet Supplies",
    ...(p.gtin && { gtin: p.gtin }), ...(p.sku && { sku: p.sku }),
    additionalProperty: p.details.map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
    ...(store.pricesConfirmed && {
      offers: {
        "@type": "Offer", url, price: (p.priceCents / 100).toFixed(2), priceCurrency: store.currency, itemCondition: "https://schema.org/NewCondition",
        availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}`, seller: { "@id": org() },
        ...(store.shippingCents !== null && { shippingDetails: { "@type": "OfferShippingDetails", shippingRate: { "@type": "MonetaryAmount", value: (store.shippingCents / 100).toFixed(2), currency: store.currency }, shippingDestination: store.shipsTo.map((c) => ({ "@type": "DefinedRegion", addressCountry: c })) } }),
        ...(store.returnsWindowDays !== null && { hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: store.shipsTo, returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: store.returnsWindowDays } }),
      },
    }),
  };
}

export const video = (v: { name: string; description: string; file: string; poster: string; seconds: number; uploaded: string }): Json => ({
  "@type": "VideoObject", name: v.name, description: v.description, thumbnailUrl: [absolute(v.poster)], contentUrl: absolute(v.file), uploadDate: `${v.uploaded}T00:00:00Z`, duration: `PT${v.seconds}S`, publisher: { "@id": org() },
});

export const article = (g: { title: string; description: string; path: string; image: string; published: string; updated: string }): Json => ({
  "@type": "Article", "@id": `${absolute(g.path)}#article`, mainEntityOfPage: absolute(g.path), headline: g.title, description: g.description, image: [absolute(g.image)], datePublished: g.published, dateModified: g.updated,
  inLanguage: store.locale, author: { "@type": "Organization", name: store.name, url: siteUrl() }, publisher: { "@id": org() },
});
