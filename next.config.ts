import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["@libsql/client"],
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82], deviceSizes: [390, 640, 828, 1080, 1440, 1920] },
  /** Old and guessed addresses lead somewhere useful, permanently. */
  async redirects() {
    return [
      { source: "/products", destination: "/shop", permanent: true },
      { source: "/collections", destination: "/shop", permanent: true },
      { source: "/collections/all", destination: "/shop", permanent: true },
      { source: "/products/detailer", destination: "/products/pet-hair-detailing-scraper", permanent: true },
      { source: "/products/grooming-glove", destination: "/products/pet-grooming-glove", permanent: true },
      { source: "/blog", destination: "/guides", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ] },
      { source: "/film/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      { source: "/og/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};
export default config;
