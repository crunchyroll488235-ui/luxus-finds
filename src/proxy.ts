import { NextResponse, type NextRequest } from "next/server";

/** One address for each page: /Shop and /SHOP go to /shop. Runs only when a path contains a capital letter. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = url.pathname.toLowerCase();
  return NextResponse.redirect(url, 308);
}
export const config = { matcher: ["/((?!_next/|api/|img/|film/|og/|shape/).*[A-Z].*)"] };
