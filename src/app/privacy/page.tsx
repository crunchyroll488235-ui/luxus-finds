import { pageMeta } from "@/lib/seo";
import { Page, Todo } from "@/components/Page";
import { store } from "@/data/store";

export const metadata = pageMeta({ title: "Privacy Policy", description: "What Luxus Finds stores when you order, write to us or join the email list, how the cart cookie works, and the choices you have.", path: "/privacy" });
export default function Privacy() {
  return (
    <Page title="Privacy" lead="A draft that describes what this website does today. Have a lawyer review it before you open the shop.">
      <h2>What we keep</h2>
      <ul><li>When you order: your name, email, delivery address and what you bought.</li><li>When you write to us: your name, email and message.</li><li>When you join the email list: your email.</li></ul>
      <h2>Your cart</h2><p>One cookie remembers your cart for up to a year. A copy of the cart is also stored in your browser so it loads quickly. This site has no advertising cookies.</p>
      <h2>Visitor statistics</h2><p>{process.env.NEXT_PUBLIC_GA_ID ? "If you agree, Google Analytics counts visits and which pages are read. It stays off until you choose Allow, and you can change your mind by clearing this site's data in your browser." : "This site does not use visitor statistics."}</p>
      <h2>Payment</h2><p>Card details are entered on Stripe's own page. We never see or store them.</p>
      <h2>Your choices</h2><p>Ask us to show, correct or delete what we hold about you. <Todo>contact address for privacy requests, and how long records are kept</Todo></p>
      <h2>Who we are</h2><p>{store.legalName}, {store.region}. <Todo>full business address</Todo></p>
    </Page>
  );
}
