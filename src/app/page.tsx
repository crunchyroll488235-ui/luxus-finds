import { notFound } from "next/navigation";
import { Billboard } from "@/components/home/Billboard";
import { BoxOpens } from "@/components/home/BoxOpens";
import { BuyKit } from "@/components/home/BuyKit";
import { Compare } from "@/components/home/Compare";
import { Fur } from "@/components/home/Fur";
import { Intro } from "@/components/home/Intro";
import { Pieces } from "@/components/home/Pieces";
import { Places } from "@/components/home/Places";
import { RollStory } from "@/components/home/RollStory";
import { getProducts } from "@/lib/products";

export const revalidate = 60;

export default async function Home() {
  const products = await getProducts();
  const kit = products.find((p) => p.category === "kit");
  if (!kit) notFound();
  return (
    <>
      <Billboard />
      <Fur />
      <Intro />
      <RollStory />
      <Pieces products={products.filter((p) => p !== kit)} />
      <BoxOpens />
      <Places />
      <Compare />
      <BuyKit kit={kit} />
    </>
  );
}
