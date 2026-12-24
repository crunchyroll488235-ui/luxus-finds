import type { MetadataRoute } from "next";
import { collections } from "@/data/collections";
import { films } from "@/data/films";
import { guides } from "@/data/guides";
import { getProducts } from "@/lib/products";
import { absolute } from "@/lib/site";

/** Built from the live catalogue. A product switched on or off in the database appears or disappears within the hour. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const newest = (dates: string[]) => dates.reduce((a, b) => (a > b ? a : b));
  const shop = newest(products.map((p) => p.updated));
  return [
    { url: absolute("/"), lastModified: shop },
    { url: absolute("/shop"), lastModified: shop },
    ...collections.map((c) => ({ url: absolute(`/collections/${c.slug}`), lastModified: c.updated, images: [absolute(c.image.src)] })),
    ...products.map((p) => ({
      url: absolute(`/products/${p.slug}`), lastModified: p.updated, images: p.photos.map((x) => absolute(x.src)),
      ...(p.film && { videos: [{ title: films[p.film].schema.name, description: films[p.film].schema.description, thumbnail_loc: absolute(films[p.film].schema.poster), content_loc: absolute(films[p.film].schema.file), duration: films[p.film].seconds, publication_date: films[p.film].schema.uploaded }] }),
    })),
    { url: absolute("/guides"), lastModified: newest(guides.map((g) => g.updated)) },
    ...guides.map((g) => ({ url: absolute(`/guides/${g.slug}`), lastModified: g.updated, images: [absolute(g.image.src)] })),
    ...["/about", "/faq", "/contact", "/shipping-returns", "/privacy", "/terms"].map((path) => ({ url: absolute(path) })),
  ];
}
