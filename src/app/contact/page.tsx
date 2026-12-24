import { pageMeta } from "@/lib/seo";
import { ContactForm } from "@/components/ContactForm";
import { Todo } from "@/components/Page";
import { store } from "@/data/store";

export const metadata = pageMeta({ title: "Contact Us", description: "Ask Luxus Finds about a pet hair tool, an order, shipping or returns. Send a message and we will reply by email.", path: "/contact" });
export default function Contact() {
  return (
    <article className="page"><div className="wrap"><h1 className="t1">Say hello</h1><div className="cols2">
      <div className="prose"><p className="lead">Question about a tool, an order, or a very fluffy cat? Write to us here.</p><p>{store.legalName}<br />{store.region}</p>{store.supportEmail ? <p><a href={`mailto:${store.supportEmail}`}>{store.supportEmail}</a></p> : <p><Todo>support email and how fast you reply</Todo></p>}</div>
      <ContactForm />
    </div></div></article>
  );
}
