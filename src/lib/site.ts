import { store } from "@/data/store";

/** The one public address of the shop. Every canonical link, sitemap entry and structured-data id is built from it. */
export const siteUrl = () => {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : "http://localhost:3000")).replace(/\/+$/, "");
};
export const absolute = (path: string) => (path === "/" ? siteUrl() : siteUrl() + path);

/**
 * The launch switch for search engines. Pages may be indexed only when the prices are real,
 * and never on a preview deployment. `npm run launch-check` explains what is still missing.
 */
export const indexable = () => store.pricesConfirmed && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
