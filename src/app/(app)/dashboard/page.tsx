import Link from "next/link";
import { requireSessionToken } from "@/lib/auth/session";
import { getMyBookings } from "@/lib/api/bookings";
import { getResources } from "@/lib/api/resources";

export const metadata = { title: "Dashboard · Scheduling Dashboard" };

/** Landing hub: quick counts + links into the two main flows. */
export default async function DashboardPage() {
  const token = await requireSessionToken();

  const now = new Date().toISOString();
  const [resources, upcoming] = await Promise.all([
    getResources(token, { pageSize: 1 }),
    getMyBookings(token, { from: now, pageSize: 100 }),
  ]);

  const resourceCount = resources.ok ? resources.data.totalCount : null;
  const upcomingCount = upcoming.ok ? upcoming.data.items.filter((b) => b.status !== "Cancelled").length : null;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Dashboard</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">Browse resources and manage your reservations.</p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/resources"
          className="rounded-xl border border-zinc-200 p-5 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
        >
          <div className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50">{resourceCount ?? "—"}</div>
          <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Bookable resources →</div>
        </Link>
        <Link
          href="/bookings"
          className="rounded-xl border border-zinc-200 p-5 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
        >
          <div className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50">{upcomingCount ?? "—"}</div>
          <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Your upcoming bookings →</div>
        </Link>
      </div>
    </div>
  );
}
