import { NextResponse, type NextRequest } from "next/server";
import { register } from "@/lib/api/auth";
import { setSession } from "@/lib/auth/session";

/**
 * BFF registration endpoint. Forwards the new-account details to the Bookings
 * API and, on success, signs the user straight in by storing the returned token
 * in an httpOnly cookie (same flow as login).
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body.email !== "string" ||
    typeof body.fullName !== "string" ||
    typeof body.password !== "string"
  ) {
    return NextResponse.json({ message: "Email, full name, and password are required." }, { status: 400 });
  }

  const result = await register({ email: body.email, fullName: body.fullName, password: body.password });
  if (!result.ok) {
    return NextResponse.json(
      { message: result.error.message, errors: result.error.problem?.errors ?? null },
      { status: result.error.status || 502 },
    );
  }

  await setSession(result.data.accessToken, result.data.expiresAt);
  return NextResponse.json({ user: result.data.user }, { status: 201 });
}
