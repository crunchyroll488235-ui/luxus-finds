"use client";
import { BtnLink } from "@/components/Btn";
import { CartLines, EmptyCart, Subtotal } from "@/components/CartLines";
import { useCart } from "@/components/CartProvider";

export default function CartPage() {
  const { cart, ready, error } = useCart();
  return (
    <div className="cartpage wrap">
      <title>Your cart | Luxus Finds</title>
      <h1 className="t1">Your cart</h1>
      {error && <p className="err" role="alert">{error}</p>}
      {cart.count ? (
        <div className="split"><CartLines /><aside data-ground="violet"><Subtotal /><BtnLink href="/checkout" full>Check out</BtnLink></aside></div>
      ) : ready ? <EmptyCart /> : <p className="lead" role="status">Fetching your cart…</p>}
    </div>
  );
}
