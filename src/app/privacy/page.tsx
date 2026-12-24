import type { Metadata } from "next";
import { Page, Todo } from "@/components/Page";
import { store } from "@/data/store";

export const metadata: Metadata = { title: "Privacy" };
export default function Privacy() {
  return (
    <Page title="Privacy" lead="A draft that describes what this website does today. Have a lawyer review it before you open the shop.">
      <h2>What we keep</h2>
      <ul><li>When you order: your name, email, delivery address and what you bought.</li><li>When you write to us: your name, email and message.</li><li>When you join the email list: your email.</li></ul>
      <h2>Your cart</h2><p>One cookie remembers your cart for up to a year. A copy of the cart is also stored in your browser so it loads quickly. This site has no advertising or tracking cookies.</p>
      <h2>Payment</h2><p>Card details are entered on Stripe's own page. We never see or store them.</p>
      <h2>Your choices</h2><p>Ask us to show, correct or delete what we hold about you. <Todo>contact address for privacy requests, and how long records are kept</Todo></p>
      <h2>Who we are</h2><p>{store.legalName}, {store.region}. <Todo>full business address</Todo></p>
    </Page>
  );
}
