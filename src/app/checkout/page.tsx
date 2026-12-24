import { pageMeta } from "@/lib/seo";
import { CheckoutForm } from "@/components/CheckoutForm";
import { store } from "@/data/store";
import { paymentMode } from "@/lib/orders";

export const metadata = pageMeta({ title: "Checkout", description: "Enter your details and place your Luxus Finds order.", path: "/checkout", index: false });
export const dynamic = "force-dynamic";
export default function Checkout() {
  return <div className="cartpage wrap"><h1 className="t1">Checkout</h1><CheckoutForm mode={paymentMode()} countries={store.shipsTo} shippingCents={store.shippingCents} /></div>;
}
