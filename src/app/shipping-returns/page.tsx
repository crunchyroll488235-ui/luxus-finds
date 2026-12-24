import { pageMeta } from "@/lib/seo";
import { Page, Todo } from "@/components/Page";
import { store } from "@/data/store";
import { money } from "@/lib/money";

export const metadata = pageMeta({ title: "Shipping and Returns", description: "Where Luxus Finds ships, what delivery costs, how long it takes, and how to send something back.", path: "/shipping-returns" });
export default function Shipping() {
  return (
    <Page title="Shipping and returns" lead="This page is a draft. The marked parts are waiting for Luxus Finds to confirm them.">
      <h2>Where we ship</h2><p>{store.shipsTo.includes("US") && "The United States."} <Todo>any other countries</Todo></p>
      <h2>Cost</h2><p>{store.shippingCents === null ? <Todo>shipping price, and any free-shipping amount</Todo> : `${money(store.shippingCents)} per order.`}</p>
      <h2>Delivery time</h2><p>{store.deliveryEstimate ?? <Todo>how long orders take to leave and to arrive</Todo>}</p>
      <h2>Returns</h2><p>{store.returnsWindowDays === null ? <Todo>how many days customers have, who pays the postage, and the condition items must be in</Todo> : `You have ${store.returnsWindowDays} days to send an item back.`}</p>
      <h2>Something arrived damaged?</h2><p>Send us a message with your order number and a photo. <Todo>how you handle damaged items</Todo></p>
    </Page>
  );
}
