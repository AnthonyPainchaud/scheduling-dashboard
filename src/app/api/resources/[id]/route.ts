import { NextResponse, type NextRequest } from "next/server";
import { deleteResource, updateResource } from "@/lib/api/resources";
import { getSessionToken } from "@/lib/auth/session";
import { RESOURCE_TYPES, type ResourceType } from "@/types/api";

/**
 * BFF update/delete-resource endpoints. Both are admin-only on the API side;
 * a non-admin token gets a 403 straight from the API, which is forwarded as-is.
 */
export async function PUT(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const token = await getSessionToken();
  if (!token) return NextResponse.json({ message: "Not authenticated." }, { status: 401 });

  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const type = body?.type as ResourceType;
  const capacity = Number(body?.capacity);
  const isActive = Boolean(body?.isActive);

  if (!name || !RESOURCE_TYPES.includes(type) || !Number.isInteger(capacity) || capacity < 0) {
    return NextResponse.json({ message: "A name, a valid type, and a non-negative capacity are required." }, { status: 400 });
  }

  const result = await updateResource(token, id, {
    name,
    description: typeof body?.description === "string" && body.description.length > 0 ? body.description : null,
    type,
    capacity,
    isActive,
  });

  if (!result.ok) {
    const status = result.error.status || 502;
    return NextResponse.json({ message: result.error.message }, { status });
  }

  return NextResponse.json({ resource: result.data });
}

export async function DELETE(_request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const token = await getSessionToken();
  if (!token) return NextResponse.json({ message: "Not authenticated." }, { status: 401 });

  const { id } = await ctx.params;
  const result = await deleteResource(token, id);

  if (!result.ok) {
    const status = result.error.status || 502;
    return NextResponse.json({ message: result.error.message }, { status });
  }

  return new NextResponse(null, { status: 204 });
}
