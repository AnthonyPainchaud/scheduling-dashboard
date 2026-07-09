import { NextResponse, type NextRequest } from "next/server";
import { login } from "@/lib/api/auth";
import { setSession } from "@/lib/auth/session";

/**
 * BFF login endpoint. The browser posts credentials here (same-origin); this
 * handler forwards them to the Bookings API, and on success stores the returned
 * access token in an httpOnly cookie. The token itself is never sent to the
 * browser, only the user profile.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.email !== "string" || typeof body.password !== "string") {
    return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
  }

  const result = await login({ email: body.email, password: body.password });
  if (!result.ok) {
    return NextResponse.json(
      { message: result.error.message, errors: result.error.problem?.errors ?? null },
      { status: result.error.status || 502 },
    );
  }

  await setSession(result.data.accessToken, result.data.expiresAt);
  return NextResponse.json({ user: result.data.user });
}
