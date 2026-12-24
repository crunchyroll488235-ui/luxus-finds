import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/CartProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Analytics } from "@/components/Analytics";
import { JsonLd } from "@/components/JsonLd";
import { graph, organization, pageMeta, website } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import "@/styles/base.css";
import "@/styles/home.css";
import "@/styles/shop.css";

const serif = localFont({ variable: "--font-serif", display: "swap", src: [
  { path: "./fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  { path: "./fonts/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
] });
const sans = localFont({ variable: "--font-sans", display: "swap", src: "./fonts/montserrat-latin-wght-normal.woff2", weight: "400 700" });

const bing = process.env.BING_SITE_VERIFICATION;
export const metadata: Metadata = {
  ...pageMeta({ title: "Reusable Pet Hair Removal Tools", description: "Reusable tools for homes with pets: a self-cleaning pet hair roller, a detailing scraper and a grooming glove. No sticky sheets, no refills.", path: "/" }),
  metadataBase: new URL(siteUrl()),
  applicationName: "Luxus Finds",
  // Pages set their own address with pageMeta(). Nothing may inherit the homepage's.
  alternates: undefined,
  formatDetection: { telephone: false, address: false, email: false },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined, other: bing ? { "msvalidate.01": bing } : undefined },
};
export const viewport: Viewport = { themeColor: "#ded4ca" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} style={{ "--serif": "var(--font-serif), Garamond, Georgia, serif", "--sans": "var(--font-sans), 'Helvetica Neue', Arial, sans-serif" } as never}>
      <body>
        <JsonLd data={graph(organization(), website())} />
        <a href="#main" className="skip">Skip to content</a>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
        <Analytics id={process.env.NEXT_PUBLIC_GA_ID} />
      </body>
    </html>
  );
}
