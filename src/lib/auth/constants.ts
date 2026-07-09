/**
 * The name of the httpOnly cookie holding the API access token.
 *
 * Kept in its own dependency-free module (no `server-only`, no `next/headers`)
 * so it can be safely imported by `proxy.ts`, which runs in the lightweight
 * proxy/edge runtime, as well as by server-only session code.
 */
export const SESSION_COOKIE = "sd_session";
