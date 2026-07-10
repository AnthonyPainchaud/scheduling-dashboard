import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityView } from "@/components/bookings/AvailabilityView";
import { ErrorState } from "@/components/ui/ErrorState";
import { getResourceBookings } from "@/lib/api/bookings";
import { getResource } from "@/lib/api/resources";
import { requireSessionToken } from "@/lib/auth/session";

export const metadata = { title: "Availability · Scheduling Dashboard" };

/** How far ahead the availability view lets you look/book. */
const HORIZON_DAYS = 14;

export default async function ResourceAvailabilityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const token = await requireSessionToken();
  const { id } = await params;

  const resourceResult = await getResource(token, id);
  if (!resourceResult.ok) {
    // Note: because this route (and its parent) has a loading.tsx, Next.js
    // streams the response and commits a 200 before this resolves, so
    // notFound() renders the correct not-found UI but the raw HTTP status
    // stays 200 rather than 404. Accepted trade-off for the loading skeleton
    // on an authenticated, non-crawled route — see the Next.js docs on
    // streaming vs. status codes if this ever needs to be revisited.
    if (resourceResult.error.status === 404) notFound();
    return <ErrorState message={resourceResult.error.message} retryHref={`/resources/${id}`} />;
  }

  const now = new Date();
  const horizon = new Date(now.getTime() + HORIZON_DAYS * 24 * 60 * 60 * 1000);
  const bookingsResult = await getResourceBookings(token, id, {
    from: now.toISOString(),
    to: horizon.toISOString(),
    includeCancelled: false,
    pageSize: 100,
  });

  const bookings = bookingsResult.ok ? bookingsResult.data.items : [];

  return (
    <div>
      <Link href="/resources" className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
        ← All resources
      </Link>

      {!bookingsResult.ok && (
        <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
          Couldn&apos;t load this resource&apos;s existing bookings ({bookingsResult.error.message}), so the
          timeline below may not reflect its real availability. You can still submit a booking — the
          server will reject it if the slot turns out to be taken.
        </p>
      )}

      <AvailabilityView resource={resourceResult.data} bookings={bookings} horizonDays={HORIZON_DAYS} />
    </div>
  );
}
