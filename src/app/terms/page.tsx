import { pageMeta } from "@/lib/seo";
import { Page, Todo } from "@/components/Page";
import { store } from "@/data/store";

export const metadata = pageMeta({ title: "Terms and Conditions", description: "The terms for buying from Luxus Finds: prices and payment, orders, returns, and using the tools safely.", path: "/terms" });
export default function Terms() {
  return (
    <Page title="Terms" lead="A draft outline. Have a lawyer review it before you open the shop.">
      <h2>Who you're buying from</h2><p>{store.legalName}, {store.region}. <Todo>full business address</Todo></p>
      <h2>Prices and payment</h2><p>Prices are in US dollars. You pay through Stripe when you order. <Todo>how sales tax is handled</Todo></p>
      <h2>Orders</h2><p>An order is complete when the payment goes through. If something you ordered turns out to be unavailable, we'll tell you and refund it.</p>
      <h2>Returns</h2><p>See the shipping and returns page.</p>
      <h2>Using the tools</h2><p>Use the glove gently, and stop if your pet isn't enjoying it. Try the detailer on a hidden spot before using it on delicate fabric.</p>
      <h2>Liability and governing law</h2><p><Todo>wording from your lawyer</Todo></p>
    </Page>
  );
}
