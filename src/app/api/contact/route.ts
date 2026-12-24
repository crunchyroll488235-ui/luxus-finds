import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { body, fail, guard } from "@/lib/http";
import { contactMessage } from "@/lib/validate";

export async function POST(req: Request) {
  const stop = guard(req, "contact", 6);
  if (stop) return stop;
  const checked = contactMessage(await body(req));
  if ("errors" in checked) return fail("Check the highlighted fields.", 422, checked.errors);
  const m = checked.ok;
  await (await db()).execute({ sql: "INSERT INTO messages (id, name, email, topic, body, created_at) VALUES (?,?,?,?,?,?)", args: [randomUUID(), m.name, m.email, m.topic, m.body, Date.now()] });
  return NextResponse.json({ ok: true });
}
