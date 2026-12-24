"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { CartLines, EmptyCart, Subtotal } from "./CartLines";
import { Dialog } from "./Dialog";
import { Bud, Mark } from "./Mark";
import { BtnLink } from "./Btn";

const links = [["/shop", "Shop"], ["/products/pet-hair-control-kit", "The kit"], ["/guides", "Guides"], ["/about", "About"], ["/faq", "Help"]] as const;

export function Header() {
  const path = usePathname();
  const { cart, open, setOpen, error } = useCart();
  const [menu, setMenu] = useState(false);
  const [state, setState] = useState({ solid: false, hide: false });
  const [bump, setBump] = useState(false);
  const before = useRef(0);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const over = document.querySelector<HTMLElement>("[data-billboard]");
      const solid = y > (over ? over.offsetHeight - 90 : 8);
      if (Math.abs(y - last) > 6 || y < 8) { const hide = y > last && y > 160; setState((s) => (s.solid === solid && s.hide === hide ? s : { solid, hide })); last = y; }
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [path]);

  useEffect(() => { setMenu(false); setOpen(false); }, [path, setOpen]);
  useEffect(() => {
    if (cart.count > before.current && before.current >= 0) { setBump(true); const t = setTimeout(() => setBump(false), 700); before.current = cart.count; return () => clearTimeout(t); }
    before.current = cart.count;
  }, [cart.count]);

  return (
    <header className="head" id="head" data-solid={state.solid || undefined} data-hide={state.hide || undefined}>
      <div className="wrap">
        <Link href="/" className="logo"><Mark line={11} />Luxus Finds</Link>
        <nav className="nav" aria-label="Main">
          {links.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
        </nav>
        <button type="button" className="cartbtn" data-bump={bump || undefined} onClick={() => setOpen(true)} aria-label={`Open cart, ${cart.count} ${cart.count === 1 ? "item" : "items"}`}>
          <Bud filled={cart.count} /><b>Cart</b> <span>{cart.count}</span>
        </button>
        <button type="button" className="menubtn" onClick={() => setMenu(true)} aria-haspopup="dialog">Menu</button>
      </div>

      <Dialog open={menu} onClose={() => setMenu(false)} label="Menu" className="sheet">
        <div className="panel" data-ground="black">
          <header><span className="logo"><Mark line={11} />Luxus Finds</span><button type="button" onClick={() => setMenu(false)}>Close</button></header>
          <nav aria-label="Menu">{links.map(([href, label]) => <Link key={href} href={href} onClick={() => setMenu(false)}>{label}</Link>)}<Link href="/contact" onClick={() => setMenu(false)}>Contact</Link></nav>
        </div>
      </Dialog>

      <Dialog open={open} onClose={() => setOpen(false)} label="Cart" className="drawer">
        <div className="panel" data-ground="black">
          <header><h2 className="t3">Your cart</h2><button type="button" onClick={() => setOpen(false)}>Close</button></header>
          {error && <p className="err" role="alert">{error}</p>}
          {cart.count ? (
            <>
              <CartLines onNavigate={() => setOpen(false)} />
              <div style={{ display: "grid", gap: 12, paddingTop: 14 }}>
                <Subtotal />
                <BtnLink href="/checkout" full onClick={() => setOpen(false)}>Check out</BtnLink>
                <Link href="/cart" className="link" style={{ justifySelf: "center" }} onClick={() => setOpen(false)}>View full cart</Link>
              </div>
            </>
          ) : <EmptyCart onNavigate={() => setOpen(false)} />}
        </div>
      </Dialog>
    </header>
  );
}
