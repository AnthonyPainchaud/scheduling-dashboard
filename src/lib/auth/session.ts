import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/auth";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import type { UserResponse } from "@/types/api";

/**
 * Persists the API access token in an httpOnly cookie.
 *
 * httpOnly means client-side JavaScript can't read it, which is the main reason
 * to prefer a cookie over localStorage: it removes the token from reach of XSS.
 * `sameSite=lax` mitigates CSRF for the top-level navigations this app uses, and
 * the cookie's lifetime is pinned to the token's own expiry so the two can't
 * drift apart. `secure` is enabled outside development so it still works over
 * plain http://localhost while you're building locally.
 */
export async function setSession(accessToken: string, expiresAt: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value;
}

/**
 * Returns the session token or redirects to /login if absent. For use in
 * protected server components — a missing token there means the session expired
 * between the proxy check and rendering.
 */
export async function requireSessionToken(): Promise<string> {
  const token = await getSessionToken();
  if (!token) redirect("/login");
  return token;
}

/**
 * Resolves the currently authenticated user by validating the stored token
 * against the API. Returns null when there is no token or the API rejects it
 * (expired/invalid), which callers treat as "not signed in".
 */
export async function getCurrentUser(): Promise<UserResponse | null> {
  const token = await getSessionToken();
  if (!token) return null;

  const result = await getMe(token);
  return result.ok ? result.data : null;
}

/**
 * Returns the current user if they are an Admin, or redirects to /login
 * (no session) or /dashboard (signed in, but not an Admin). This is the real
 * authorization boundary for admin pages — the role comes from `/me`, which
 * itself reflects the JWT-authenticated session, not anything client-supplied.
 * `proxy.ts` only does a cheap optimistic redirect; this is what's definitive.
 */
export async function requireAdmin(): Promise<UserResponse> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "Admin") redirect("/dashboard");
  return user;
}
