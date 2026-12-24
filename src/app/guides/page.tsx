import Link from "next/link";
import { Crumbs } from "@/components/Crumbs";
import { JsonLd } from "@/components/JsonLd";
import { guides } from "@/data/guides";
import { breadcrumbs, graph, pageMeta, type Crumb } from "@/lib/seo";

const trail: Crumb[] = [["Guides", "/guides"]];
export const metadata = pageMeta({ title: "Pet Hair Guides", description: "Short, practical guides to pet hair: car carpet, couches, clothes, grooming gloves, and whether to buy a reusable roller or a lint roller.", path: "/guides" });
export default function Guides() {
  return (
    <article className="page"><JsonLd data={graph(breadcrumbs(trail))} /><div className="wrap">
      <Crumbs trail={trail} /><h1 className="t1">Pet hair, explained</h1>
      <ul className="guidelist">{guides.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}><h2 className="t3">{g.title}</h2><p>{g.description}</p><span className="small">{g.minutes} minute read</span></Link></li>)}</ul>
    </div></article>
  );
}
