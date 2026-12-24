import { NextResponse } from "next/server";
import { store } from "@/data/store";
import { body, fail, guard } from "@/lib/http";
import { placeOrder } from "@/lib/orders";
import { checkoutDetails } from "@/lib/validate";

export async function POST(req: Request) {
  const stop = guard(req, "checkout", 10);
  if (stop) return stop;
  const checked = checkoutDetails(await body(req), store.shipsTo);
  if ("errors" in checked) return fail("Check the highlighted fields.", 422, checked.errors);
  try {
    const placed = await placeOrder(checked.ok);
    return "error" in placed ? fail(placed.error, 409) : NextResponse.json(placed);
  } catch (e) {
    console.error("checkout failed", e);
    return fail("We couldn't start checkout. Nothing was charged. Please try again.", 502);
  }
}
