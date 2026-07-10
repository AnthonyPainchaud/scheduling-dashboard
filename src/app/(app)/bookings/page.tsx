import Link from "next/link";
import { MyBookingsList } from "@/components/bookings/MyBookingsList";
import { ErrorState } from "@/components/ui/ErrorState";
import { getMyBookings } from "@/lib/api/bookings";
import { getResources } from "@/lib/api/resources";
import { requireSessionToken } from "@/lib/auth/session";

export const metadata = { title: "My bookings · Scheduling Dashboard" };

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const token = await requireSessionToken();
  const { show } = await searchParams;
  const showAll = show === "all";

  const now = new Date().toISOString();
  const [bookingsResult, resourcesResult] = await Promise.all([
    getMyBookings(
      token,
      showAll
        ? { includeCancelled: true, pageSize: 100 }
        : { from: now, includeCancelled: false, pageSize: 100 },
    ),
    // Bookings reference resources by id only; fetch resources to show their names.
    getResources(token, { pageSize: 100 }),
  ]);

  if (!bookingsResult.ok) {
    return <ErrorState message={bookingsResult.error.message} retryHref="/bookings" />;
  }

  const resourceNames: Record<string, string> = resourcesResult.ok
    ? Object.fromEntries(resourcesResult.data.items.map((r) => [r.id, r.name]))
    : {};

  return (
    <div>
      {!resourcesResult.ok && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
          Couldn&apos;t load resource names ({resourcesResult.error.message}); bookings below will show
          without them.
        </p>
      )}

      <div className="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">My bookings</h1>
        <div className="text-sm">
          {showAll ? (
            <Link href="/bookings" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">
              Show upcoming only
            </Link>
          ) : (
            <Link href="/bookings?show=all" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">
              Show all (incl. past &amp; cancelled)
            </Link>
          )}
        </div>
      </div>

      <MyBookingsList bookings={bookingsResult.data.items} resourceNames={resourceNames} />
    </div>
  );
}
