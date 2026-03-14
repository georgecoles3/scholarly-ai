import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/lib/session";

const protectedRoutes = [
  "/dashboard",
  "/subjects",
  "/knowledge-base",
  "/builder",
  "/marking",
  "/curriculum",
  "/admin",
  "/exports"
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const needsSession = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (!needsSession) {
    return NextResponse.next();
  }

  const session = request.cookies.get(SESSION_COOKIE)?.value;

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
