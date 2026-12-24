import type { MetadataRoute } from "next";
import { catalogue } from "@/data/catalogue";
import { siteUrl } from "@/lib/orders";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/shop", ...catalogue.map((p) => `/products/${p.slug}`), "/about", "/faq", "/contact", "/shipping-returns", "/privacy", "/terms"].map((path) => ({ url: siteUrl() + path }));
}
