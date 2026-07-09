import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth/session";

/** Clears the session cookie. The API uses stateless JWTs, so there's nothing to revoke server-side. */
export async function POST() {
  await clearSession();
  return NextResponse.json({ ok: true });
}
