import Link from "next/link";
import { collections } from "@/data/collections";
import { store } from "@/data/store";
import { Newsletter } from "./Newsletter";
import { Wordmark } from "./Mark";

export function Footer() {
  return (
    <footer className="foot" data-ground="black">
      <div className="wrap">
        <Newsletter />
        <nav className="cols" aria-label="Footer">
          <div><h3>Shop</h3><Link href="/shop">All pet hair removers</Link><Link href="/products/pet-hair-control-kit">Pet Hair Control Kit</Link><Link href="/products/pet-hair-roller">Roller</Link><Link href="/products/pet-hair-detailing-scraper">Detailing scraper</Link><Link href="/products/pet-grooming-glove">Grooming glove</Link></div>
          <div><h3>Pet hair on</h3>{collections.map((c) => <Link key={c.slug} href={`/collections/${c.slug}`}>{c.name}</Link>)}<Link href="/guides">Guides</Link></div>
          <div><h3>Help</h3><Link href="/faq">Questions</Link><Link href="/shipping-returns">Shipping and returns</Link><Link href="/contact">Contact</Link><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div>
                    <div><h3>{store.legalName}</h3><p>{store.region}</p>{store.supportEmail && <a href={`mailto:${store.supportEmail}`}>{store.supportEmail}</a>}<p style={{ marginTop: 14 }}>For the pets who make home feel like home.</p></div>
        </nav>
        <Wordmark className="word" />
        <p className="legal"><span>© {new Date().getFullYear()} {store.legalName}</span>{!store.pricesConfirmed && <span>Shop preview: prices are samples and no payments are taken.</span>}</p>
      </div>
    </footer>
  );
}
