import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityView } from "@/components/bookings/AvailabilityView";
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
    if (resourceResult.error.status === 404) notFound();
    return (
      <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
        Couldn&apos;t load this resource: {resourceResult.error.message}
      </p>
    );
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
      <AvailabilityView resource={resourceResult.data} bookings={bookings} horizonDays={HORIZON_DAYS} />
    </div>
  );
}
