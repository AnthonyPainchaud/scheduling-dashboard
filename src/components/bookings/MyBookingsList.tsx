"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Time } from "@/components/ui/Time";
import { bookingStatusBadge } from "@/lib/labels";
import type { BookingResponse } from "@/types/api";

export function MyBookingsList({
  bookings,
  resourceNames,
}: {
  bookings: BookingResponse[];
  resourceNames: Record<string, string>;
}) {
  const router = useRouter();
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function cancel(id: string) {
    setCancelingId(id);
    setErrors((prev) => ({ ...prev, [id]: "" }));
    try {
      const response = await fetch(`/api/bookings/${id}/cancel`, { method: "POST" });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setErrors((prev) => ({ ...prev, [id]: data?.message ?? "Could not cancel this booking." }));
        return;
      }
      router.refresh();
    } catch {
      setErrors((prev) => ({ ...prev, [id]: "Something went wrong. Please try again." }));
    } finally {
      setCancelingId(null);
    }
  }

  if (bookings.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        No bookings to show.
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-zinc-900 dark:text-zinc-50">
                {resourceNames[booking.resourceId] ?? "Unknown resource"}
              </span>
              <span className={"rounded-full px-2 py-0.5 text-xs font-medium " + bookingStatusBadge[booking.status]}>
                {booking.status}
              </span>
            </div>
            <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              <Time iso={booking.startsAt} /> → <Time iso={booking.endsAt} mode="time" />
            </div>
            {booking.notes && <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{booking.notes}</div>}
            {errors[booking.id] && (
              <div role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{errors[booking.id]}</div>
            )}
          </div>

          {booking.status !== "Cancelled" && (
            <button
              type="button"
              onClick={() => cancel(booking.id)}
              disabled={cancelingId === booking.id}
              className="shrink-0 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {cancelingId === booking.id ? "Cancelling…" : "Cancel"}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
