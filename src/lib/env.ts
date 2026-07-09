import "server-only";

/**
 * Server-only configuration. The API base URL is read here and never exposed to
 * the browser (no NEXT_PUBLIC_ prefix), because all calls to the Bookings API go
 * through Next.js server code (route handlers / server components), never the client.
 */
export const API_BASE_URL = (process.env.API_BASE_URL ?? "http://localhost:8080").replace(/\/+$/, "");
