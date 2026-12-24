import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/CartProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { store } from "@/data/store";
import "@/styles/base.css";
import "@/styles/home.css";
import "@/styles/shop.css";

const serif = localFont({ variable: "--font-serif", display: "swap", src: [
  { path: "./fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  { path: "./fonts/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
] });
const sans = localFont({ variable: "--font-sans", display: "swap", src: "./fonts/montserrat-latin-wght-normal.woff2", weight: "400 700" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Luxus Finds | Less fur. More cuddles.", template: "%s | Luxus Finds" },
  description: "Reusable tools for homes with pets: a self-cleaning hair roller, a detailing scraper and a grooming glove. No sticky sheets, no refills.",
  openGraph: { siteName: "Luxus Finds", type: "website", images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "The Luxus Finds Pet Hair Control Kit" }] },
  twitter: { card: "summary_large_image" },
  // The shop stays out of search results until prices are confirmed in src/data/store.ts
  robots: store.pricesConfirmed ? undefined : { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#ded4ca" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} style={{ "--serif": "var(--font-serif), Garamond, Georgia, serif", "--sans": "var(--font-sans), 'Helvetica Neue', Arial, sans-serif" } as never}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
