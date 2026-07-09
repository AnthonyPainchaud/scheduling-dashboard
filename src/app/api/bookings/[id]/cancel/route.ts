import { NextResponse, type NextRequest } from "next/server";
import { cancelBooking } from "@/lib/api/bookings";
import { getSessionToken } from "@/lib/auth/session";

/** BFF cancel-booking endpoint. */
export async function POST(_request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const token = await getSessionToken();
  if (!token) return NextResponse.json({ message: "Not authenticated." }, { status: 401 });

  const { id } = await ctx.params;
  const result = await cancelBooking(token, id);

  if (!result.ok) {
    const status = result.error.status || 502;
    return NextResponse.json({ message: result.error.message }, { status });
  }

  return NextResponse.json({ booking: result.data });
}
