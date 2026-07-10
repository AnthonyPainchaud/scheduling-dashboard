import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { proxy } from "@/proxy";

function requestFor(path: string, { signedIn = false }: { signedIn?: boolean } = {}) {
  const headers = signedIn ? { cookie: `${SESSION_COOKIE}=some-token` } : undefined;
  return new NextRequest(new URL(path, "http://localhost:3000"), { headers });
}

describe("proxy (route protection)", () => {
  it("redirects an anonymous visitor away from a protected route to /login, preserving the target", () => {
    const response = proxy(requestFor("/dashboard"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3000/login?redirect=%2Fdashboard");
  });

  it("redirects an anonymous visitor away from the admin section too", () => {
    const response = proxy(requestFor("/admin/resources"));

    expect(response.headers.get("location")).toBe("http://localhost:3000/login?redirect=%2Fadmin%2Fresources");
  });

  it("lets an anonymous visitor reach /login", () => {
    const response = proxy(requestFor("/login"));

    expect(response.headers.get("location")).toBeNull();
  });

  it("lets a signed-in visitor reach a protected route", () => {
    const response = proxy(requestFor("/bookings", { signedIn: true }));

    expect(response.headers.get("location")).toBeNull();
  });

  it("redirects a signed-in visitor away from /login to /dashboard", () => {
    const response = proxy(requestFor("/login", { signedIn: true }));

    expect(response.headers.get("location")).toBe("http://localhost:3000/dashboard");
  });

  it("redirects a signed-in visitor away from /register to /dashboard", () => {
    const response = proxy(requestFor("/register", { signedIn: true }));

    expect(response.headers.get("location")).toBe("http://localhost:3000/dashboard");
  });
});
