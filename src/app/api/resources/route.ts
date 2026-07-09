import { NextResponse, type NextRequest } from "next/server";
import { createResource } from "@/lib/api/resources";
import { getSessionToken } from "@/lib/auth/session";
import { RESOURCE_TYPES, type ResourceType } from "@/types/api";

/** BFF create-resource endpoint (so the browse view can add bookable resources). */
export async function POST(request: NextRequest) {
  const token = await getSessionToken();
  if (!token) return NextResponse.json({ message: "Not authenticated." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const type = body?.type as ResourceType;
  const capacity = Number(body?.capacity);

  if (!name || !RESOURCE_TYPES.includes(type) || !Number.isInteger(capacity) || capacity < 0) {
    return NextResponse.json({ message: "A name, a valid type, and a non-negative capacity are required." }, { status: 400 });
  }

  const result = await createResource(token, {
    name,
    description: typeof body?.description === "string" && body.description.length > 0 ? body.description : null,
    type,
    capacity,
  });

  if (!result.ok) {
    const status = result.error.status || 502;
    return NextResponse.json({ message: result.error.message }, { status });
  }

  return NextResponse.json({ resource: result.data }, { status: 201 });
}
