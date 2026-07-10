import "server-only";

import { apiFetch, type ApiResult } from "@/lib/api/client";
import type { AdminBookingResponse, BookingResponse, CreateBookingRequest, PagedResult } from "@/types/api";

export interface BookingListQuery {
  from?: string;
  to?: string;
  includeCancelled?: boolean;
  page?: number;
  pageSize?: number;
}

export interface AdminBookingListQuery extends BookingListQuery {
  resourceId?: string;
  userId?: string;
}

function toQueryString(query: BookingListQuery): string {
  const params = new URLSearchParams();
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  if (query.includeCancelled !== undefined) params.set("includeCancelled", String(query.includeCancelled));
  params.set("page", String(query.page ?? 1));
  params.set("pageSize", String(query.pageSize ?? 50));
  return params.toString();
}

export function getResourceBookings(
  token: string,
  resourceId: string,
  query: BookingListQuery = {},
): Promise<ApiResult<PagedResult<BookingResponse>>> {
  return apiFetch<PagedResult<BookingResponse>>(
    `/api/v1/resources/${resourceId}/bookings?${toQueryString(query)}`,
    { token },
  );
}

export function getMyBookings(
  token: string,
  query: BookingListQuery = {},
): Promise<ApiResult<PagedResult<BookingResponse>>> {
  return apiFetch<PagedResult<BookingResponse>>(`/api/v1/me/bookings?${toQueryString(query)}`, { token });
}

export function createBooking(
  token: string,
  body: CreateBookingRequest,
): Promise<ApiResult<BookingResponse>> {
  return apiFetch<BookingResponse>("/api/v1/bookings", { method: "POST", body, token });
}

export function cancelBooking(token: string, id: string): Promise<ApiResult<BookingResponse>> {
  return apiFetch<BookingResponse>(`/api/v1/bookings/${id}/cancel`, { method: "POST", token });
}

/** Admin only — lists bookings across every resource and user. The API returns 403 for a non-admin token. */
export function getAllBookingsForAdmin(
  token: string,
  query: AdminBookingListQuery = {},
): Promise<ApiResult<PagedResult<AdminBookingResponse>>> {
  const params = new URLSearchParams(toQueryString(query));
  if (query.resourceId) params.set("resourceId", query.resourceId);
  if (query.userId) params.set("userId", query.userId);
  return apiFetch<PagedResult<AdminBookingResponse>>(`/api/v1/admin/bookings?${params}`, { token });
}
