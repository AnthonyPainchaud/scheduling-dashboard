import type { ReactNode } from "react";
import { AdminSubNav } from "@/components/admin/AdminSubNav";
import { requireAdmin } from "@/lib/auth/session";

/**
 * Real authorization boundary for the admin section. `proxy.ts` does a cheap
 * cookie-presence redirect for `/admin/*`, but the definitive check happens
 * here: `requireAdmin()` validates the session against the API and reads the
 * user's role from `/me` — a non-admin (even with a valid session) is
 * redirected to `/dashboard`, and the check re-runs on every navigation into
 * this section, not just once at login.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Admin</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Manage resources and view all bookings across every user.
        </p>
      </div>
      <AdminSubNav />
      {children}
    </div>
  );
}
