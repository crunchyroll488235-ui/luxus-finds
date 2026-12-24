import "server-only";
import { NextResponse } from "next/server";

const hits = new Map<string, { n: number; reset: number }>();

/** Rejects cross-site posts and simple floods. Returns a response to send, or null to carry on. */
export function guard(req: Request, bucket: string, perMinute: number): NextResponse | null {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return fail("This request came from another site.", 403);
  const now = Date.now();
  if (hits.size > 5000) for (const [k, h] of hits) if (h.reset < now) hits.delete(k);
  const key = `${bucket}:${req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"}`;
  const hit = hits.get(key);
  if (!hit || hit.reset < now) hits.set(key, { n: 1, reset: now + 60_000 });
  else if (++hit.n > perMinute) return fail("Too many tries. Wait a minute and try again.", 429);
  return null;
}

export const fail = (error: string, status = 400, errors?: Record<string, string>) => NextResponse.json({ error, errors }, { status });
export const body = async (req: Request): Promise<Record<string, unknown>> => {
  try { const v = await req.json(); return v && typeof v === "object" ? v : {}; } catch { return {}; }
};
