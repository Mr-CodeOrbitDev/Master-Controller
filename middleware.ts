import { NextResponse, type NextRequest } from "next/server";
import { verify } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  if (await verify(req.cookies.get("ms_session")?.value)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  return NextResponse.redirect(url);
}

// /api/report is called by your apps with their App ID + API key, so it skips the login check.
export const config = {
  matcher: ["/((?!login|api/report|_next|logo.svg|icon.svg|favicon.ico).*)"],
};
