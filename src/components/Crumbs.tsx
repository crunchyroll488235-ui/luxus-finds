import Link from "next/link";
import type { Crumb } from "@/lib/seo";
/** Visible trail that matches the BreadcrumbList structured data. */
export const Crumbs = ({ trail }: { trail: Crumb[] }) => (
  <nav className="crumbs small" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li>{trail.map(([name, path], i) => <li key={path}>{i === trail.length - 1 ? <span aria-current="page">{name}</span> : <Link href={path}>{name}</Link>}</li>)}</ol></nav>
);
