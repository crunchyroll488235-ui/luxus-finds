import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import { BtnLink } from "@/components/Btn";
import { Todo } from "@/components/Page";
import { store } from "@/data/store";

export const metadata = pageMeta({ title: "About Us", description: "Luxus Finds makes reusable tools for homes with pets. Why we put a roller, a scraper and a glove in one box, and what we believe about pets and fur.", path: "/about", image: "/og/about.jpg", imageAlt: "Illustration of a woman rolling a couch clean beside a dog and a cat" });
export default function About() {
  return (
    <article className="about">
      <header data-ground="violet" data-top="light"><div className="wrap"><h1 className="t1">For the pets who make home feel like home.</h1></div></header>
      <div className="aboutpic"><Image src="/img/pet-hair-roller-couch-dog-and-cat.webp" alt="Illustration: a woman rolling a couch clean while a golden retriever and a tabby cat sit nearby" width={1884} height={1834} sizes="(max-width: 900px) 100vw, 60vw" preload fetchPriority="high" /></div>
      <div className="wrap abouttext">
        <div className="prose">
          <p className="t3">That sentence is printed inside the lid of our box. It's also the whole idea.</p>
          <p className="lead">Pets come with fur, and fur gets everywhere. We don't think the answer is fewer cuddles or a drawer full of sticky sheets. It's a few good tools you keep.</p>
          <p className="lead">So we put three in a box: a roller for the big surfaces, a detailer for the corners, and a glove for the pet itself. None of them needs a refill.</p>
          <p>{store.legalName} is based in {store.region}. Our tools are made in China.</p>
          <p><Todo>who started Luxus Finds, when, and the pet that inspired it</Todo></p>
          <p><BtnLink href="/shop">See the shop</BtnLink></p>
        </div>
      </div>
    </article>
  );
}
