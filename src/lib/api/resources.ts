import "server-only";

import { apiFetch, type ApiResult } from "@/lib/api/client";
import type { CreateResourceRequest, PagedResult, ResourceResponse } from "@/types/api";

export function getResources(
  token: string,
  { page = 1, pageSize = 50 }: { page?: number; pageSize?: number } = {},
): Promise<ApiResult<PagedResult<ResourceResponse>>> {
  const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return apiFetch<PagedResult<ResourceResponse>>(`/api/v1/resources?${query}`, { token });
}

export function getResource(token: string, id: string): Promise<ApiResult<ResourceResponse>> {
  return apiFetch<ResourceResponse>(`/api/v1/resources/${id}`, { token });
}

export function createResource(
  token: string,
  body: CreateResourceRequest,
): Promise<ApiResult<ResourceResponse>> {
  return apiFetch<ResourceResponse>("/api/v1/resources", { method: "POST", body, token });
}
