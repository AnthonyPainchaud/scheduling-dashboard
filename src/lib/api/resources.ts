import "server-only";

import { apiFetch, type ApiResult } from "@/lib/api/client";
import type { CreateResourceRequest, PagedResult, ResourceResponse, UpdateResourceRequest } from "@/types/api";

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

/** Admin only — the API returns 403 for a non-admin token. */
export function updateResource(
  token: string,
  id: string,
  body: UpdateResourceRequest,
): Promise<ApiResult<ResourceResponse>> {
  return apiFetch<ResourceResponse>(`/api/v1/resources/${id}`, { method: "PUT", body, token });
}

/** Admin only — the API returns 403 for a non-admin token. */
export function deleteResource(token: string, id: string): Promise<ApiResult<void>> {
  return apiFetch<void>(`/api/v1/resources/${id}`, { method: "DELETE", token });
}
