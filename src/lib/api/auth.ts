import "server-only";

import { apiFetch, type ApiResult } from "@/lib/api/client";
import type { AuthResponse, LoginRequest, RegisterRequest, UserResponse } from "@/types/api";

/** POST /api/v1/auth/register — create an account and receive an access token. */
export function register(body: RegisterRequest): Promise<ApiResult<AuthResponse>> {
  return apiFetch<AuthResponse>("/api/v1/auth/register", { method: "POST", body });
}

/** POST /api/v1/auth/login — exchange credentials for an access token. */
export function login(body: LoginRequest): Promise<ApiResult<AuthResponse>> {
  return apiFetch<AuthResponse>("/api/v1/auth/login", { method: "POST", body });
}

/** GET /api/v1/users/me — the profile of the token's owner. */
export function getMe(token: string): Promise<ApiResult<UserResponse>> {
  return apiFetch<UserResponse>("/api/v1/users/me", { token });
}
