import { NextResponse, type NextRequest } from "next/server";
import { createBooking } from "@/lib/api/bookings";
import { getSessionToken } from "@/lib/auth/session";

/** Categorizes the API failure so the UI can react (esp. to a double-booking). */
function kindFor(status: number): "conflict" | "notFound" | "validation" | "error" {
  if (status === 409) return "conflict";
  if (status === 404) return "notFound";
  if (status === 400) return "validation";
  return "error";
}

/**
 * BFF create-booking endpoint. Forwards to the API with the caller's token and
 * maps the response so the client can distinguish a 409 double-booking (the key
 * race case) from validation and other errors.
 */
export async function POST(request: NextRequest) {
  const token = await getSessionToken();
  if (!token) return NextResponse.json({ message: "Not authenticated." }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body.resourceId !== "string" || typeof body.startsAt !== "string" || typeof body.endsAt !== "string") {
    return NextResponse.json({ kind: "validation", message: "resourceId, startsAt and endsAt are required." }, { status: 400 });
  }

  const result = await createBooking(token, {
    resourceId: body.resourceId,
    startsAt: body.startsAt,
    endsAt: body.endsAt,
    notes: typeof body.notes === "string" && body.notes.length > 0 ? body.notes : null,
  });

  if (!result.ok) {
    const status = result.error.status || 502;
    return NextResponse.json({ kind: kindFor(status), message: result.error.message }, { status });
  }

  return NextResponse.json({ booking: result.data }, { status: 201 });
}
