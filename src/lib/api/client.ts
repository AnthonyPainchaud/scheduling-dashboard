import "server-only";

import { API_BASE_URL } from "@/lib/env";
import type { ProblemDetails } from "@/types/api";

export interface ApiError {
  /** HTTP status from the API, or 0 if the request never completed (network error). */
  status: number;
  /** Parsed RFC 7807 body, when the API returned one. */
  problem: ProblemDetails | null;
  /** A human-readable message suitable for surfacing to the user. */
  message: string;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Bearer token to send as Authorization, when calling a protected endpoint. */
  token?: string;
}

/**
 * Thin typed wrapper over `fetch` for the Bookings API. Server-only: it reads the
 * base URL from server config and is meant to be called from route handlers and
 * server components, never the browser. Auth responses are never cached.
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<ApiResult<T>> {
  const { method = "GET", body, token } = options;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return {
      ok: false,
      error: { status: 0, problem: null, message: "Unable to reach the API. Is it running?" },
    };
  }

  if (response.status === 204) {
    return { ok: true, data: undefined as T };
  }

  const raw = await response.text();
  const payload = raw.length > 0 ? safeParse(raw) : null;

  if (!response.ok) {
    const problem = isProblemDetails(payload) ? payload : null;
    return {
      ok: false,
      error: { status: response.status, problem, message: toMessage(problem, response.status) },
    };
  }

  return { ok: true, data: payload as T };
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function isProblemDetails(value: unknown): value is ProblemDetails {
  return typeof value === "object" && value !== null;
}

/** Derives the most specific message available from a problem-details body. */
function toMessage(problem: ProblemDetails | null, status: number): string {
  if (problem?.detail) return problem.detail;

  if (problem?.errors) {
    const first = Object.values(problem.errors).flat()[0];
    if (first) return first;
  }

  if (problem?.title) return problem.title;

  return status === 0 ? "Unable to reach the API." : `Request failed with status ${status}.`;
}
