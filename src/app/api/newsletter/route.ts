import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { body, fail, guard } from "@/lib/http";
import { isEmail } from "@/lib/validate";

export async function POST(req: Request) {
  const stop = guard(req, "newsletter", 6);
  if (stop) return stop;
  const email = String((await body(req)).email ?? "").trim().toLowerCase();
  if (!isEmail(email)) return fail("Enter an email address, like name@example.com", 422);
  await (await db()).execute({ sql: "INSERT INTO subscribers (email, created_at) VALUES (?, ?) ON CONFLICT(email) DO NOTHING", args: [email, Date.now()] });
  return NextResponse.json({ ok: true });
}
