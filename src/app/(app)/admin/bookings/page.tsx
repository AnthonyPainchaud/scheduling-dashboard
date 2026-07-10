import Link from "next/link";
import { ErrorState } from "@/components/ui/ErrorState";
import { Time } from "@/components/ui/Time";
import { bookingStatusBadge } from "@/lib/labels";
import { getAllBookingsForAdmin } from "@/lib/api/bookings";
import { requireSessionToken } from "@/lib/auth/session";

export const metadata = { title: "Admin · All bookings · Scheduling Dashboard" };

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const token = await requireSessionToken();
  const { show } = await searchParams;
  const includeCancelled = show === "all";

  const result = await getAllBookingsForAdmin(token, { includeCancelled, pageSize: 100 });

  if (!result.ok) {
    return <ErrorState message={result.error.message} retryHref="/admin/bookings" />;
  }

  const { items, totalCount } = result.data;

  return (
    <div>
      <div className="mb-4 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {totalCount} {totalCount === 1 ? "booking" : "bookings"}
        </p>
        {includeCancelled ? (
          <Link href="/admin/bookings" className="text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-100">
            Hide cancelled
          </Link>
        ) : (
          <Link href="/admin/bookings?show=all" className="text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-100">
            Show cancelled too
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          No bookings to show.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Resource</th>
                <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Booked by</th>
                <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">When</th>
                <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((booking) => (
                <tr key={booking.id} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
                  <td className="px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-50">{booking.resourceName}</td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {booking.userFullName}
                    <div className="text-xs text-zinc-400 dark:text-zinc-500">{booking.userEmail}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">
                    <Time iso={booking.startsAt} /> → <Time iso={booking.endsAt} mode="time" />
                  </td>
                  <td className="px-4 py-3">
                    <span className={"rounded-full px-2 py-0.5 text-xs font-medium " + bookingStatusBadge[booking.status]}>
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
