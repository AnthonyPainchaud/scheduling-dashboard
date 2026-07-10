/**
 * TypeScript mirrors of the Bookings API contract.
 *
 * These match the ASP.NET Core DTOs exactly (System.Text.Json emits camelCase,
 * enums as strings). See the API's Application-layer DTOs and controllers.
 */

// --- Auth ------------------------------------------------------------------

export type UserRole = "User" | "Admin";

export interface UserResponse {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  /** ISO-8601 timestamp. */
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  /** ISO-8601 timestamp at which the access token expires. */
  expiresAt: string;
  user: UserResponse;
}

export interface RegisterRequest {
  email: string;
  fullName: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// --- Resources -------------------------------------------------------------

export type ResourceType = "MeetingRoom" | "Equipment" | "Appointment" | "Other";

export const RESOURCE_TYPES: ResourceType[] = ["MeetingRoom", "Equipment", "Appointment", "Other"];

export interface ResourceResponse {
  id: string;
  name: string;
  description: string | null;
  type: ResourceType;
  capacity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateResourceRequest {
  name: string;
  description?: string | null;
  type: ResourceType;
  capacity: number;
}

export interface UpdateResourceRequest {
  name: string;
  description?: string | null;
  type: ResourceType;
  capacity: number;
  isActive: boolean;
}

// --- Bookings --------------------------------------------------------------

export type BookingStatus = "Pending" | "Confirmed" | "Cancelled";

export interface BookingResponse {
  id: string;
  resourceId: string;
  userId: string;
  /** ISO-8601 start (inclusive). */
  startsAt: string;
  /** ISO-8601 end (exclusive). */
  endsAt: string;
  status: BookingStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateBookingRequest {
  resourceId: string;
  startsAt: string;
  endsAt: string;
  notes?: string | null;
}

/**
 * A booking enriched with resource and owner details, returned by the
 * admin-only all-bookings endpoint (GET /api/v1/admin/bookings).
 */
export interface AdminBookingResponse {
  id: string;
  resourceId: string;
  resourceName: string;
  userId: string;
  userEmail: string;
  userFullName: string;
  startsAt: string;
  endsAt: string;
  status: BookingStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string | null;
}

// --- Shared ----------------------------------------------------------------

/** Envelope returned by every list endpoint. */
export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

/**
 * RFC 7807 problem-details payload. Domain failures carry `detail`;
 * model-validation failures (400) carry `errors` (field → messages).
 */
export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
  traceId?: string;
}
