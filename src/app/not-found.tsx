import { BtnLink } from "@/components/Btn";
export default function NotFound() {
  return <article className="page"><div className="wrap" style={{ display: "grid", gap: 26, justifyItems: "start" }}><h1 className="t1">Lost, like a sock.</h1><p className="lead">There's no page at this address. The shop is still where you left it.</p><BtnLink href="/shop">See the shop</BtnLink></div></article>;
}
