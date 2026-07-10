import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";

// In Next.js 16, Middleware is called Proxy. This runs before matched requests
// and does only a cheap, optimistic auth check — the presence of the session
// cookie — to route users. It is NOT the authorization boundary: protected
// pages still validate the token against the API server-side (see getCurrentUser).

const AUTH_ROUTES = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const { pathname } = request.nextUrl;

  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // Signed-in users have no reason to see login/register — send them to the app.
  if (isAuthRoute) {
    return hasSession ? NextResponse.redirect(new URL("/dashboard", request.url)) : NextResponse.next();
  }

  // Everything else matched below is protected: bounce anonymous users to login,
  // preserving where they were headed.
  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // /admin/:path* only gets the cheap "is there a session at all" check here —
  // the actual Admin-role check happens server-side in (app)/admin/layout.tsx
  // via requireAdmin(), since role isn't decodable from the opaque cookie value.
  matcher: ["/dashboard/:path*", "/resources/:path*", "/bookings/:path*", "/admin/:path*", "/login", "/register"],
};
