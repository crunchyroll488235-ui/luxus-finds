import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

/**
 * Cart, checkout and order pages are not blocked here. They carry a noindex tag, and a search engine
 * can only obey that tag if it is allowed to read the page.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: absolute("/sitemap.xml") };
}
