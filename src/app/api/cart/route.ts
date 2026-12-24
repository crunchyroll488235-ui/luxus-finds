import { NextResponse } from "next/server";
import { changeCart, readCart } from "@/lib/cart";
import { body, fail, guard } from "@/lib/http";

export async function GET() {
  return NextResponse.json(await readCart(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const stop = guard(req, "cart", 120);
  if (stop) return stop;
  const { slug, qty, mode } = await body(req);
  if (typeof slug !== "string" || typeof qty !== "number" || !Number.isInteger(qty) || qty < 0 || (mode !== "add" && mode !== "set")) return fail("That cart change isn't valid.");
  const cart = await changeCart(slug, qty, mode);
  return cart ? NextResponse.json(cart) : fail("We couldn't find that product.", 404);
}
