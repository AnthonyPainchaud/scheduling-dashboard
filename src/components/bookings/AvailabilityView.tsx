"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { buttonClass, fieldClass, labelClass } from "@/components/auth/formStyles";
import { resourceTypeLabel } from "@/lib/labels";
import { useIsClient } from "@/lib/useIsClient";
import type { BookingResponse, ResourceResponse } from "@/types/api";

// Timeline window shown per day.
const START_HOUR = 8;
const END_HOUR = 20;

type Feedback = { kind: "success" | "conflict" | "validation" | "error"; message: string };

interface Slot {
  start: Date;
  end: Date;
  booked: boolean;
  past: boolean;
}

export function AvailabilityView({
  resource,
  bookings,
  horizonDays,
}: {
  resource: ResourceResponse;
  bookings: BookingResponse[];
  horizonDays: number;
}) {
  const router = useRouter();
  const mounted = useIsClient();
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [start, setStart] = useState(() => toLocalInput(withHour(selectedDate, 9)));
  const [end, setEnd] = useState(() => toLocalInput(withHour(selectedDate, 10)));
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reset the form to a 09:00–10:00 default whenever the selected day changes
  // (the user may then freely edit start/end, e.g. by clicking a slot). This
  // adjusts state during render rather than in an effect, per React's guidance
  // on syncing state to a changed value without an extra render pass.
  const [dateForDefaults, setDateForDefaults] = useState(selectedDate);
  if (selectedDate !== dateForDefaults) {
    setDateForDefaults(selectedDate);
    setStart(toLocalInput(withHour(selectedDate, 9)));
    setEnd(toLocalInput(withHour(selectedDate, 10)));
  }

  const parsedBookings = useMemo(
    () => bookings.map((b) => ({ start: new Date(b.startsAt), end: new Date(b.endsAt) })),
    [bookings],
  );

  const slots = useMemo<Slot[]>(() => {
    if (!mounted) return [];
    const now = new Date();
    const result: Slot[] = [];
    for (let hour = START_HOUR; hour < END_HOUR; hour++) {
      const slotStart = withHour(selectedDate, hour);
      const slotEnd = withHour(selectedDate, hour + 1);
      const booked = parsedBookings.some((b) => b.start < slotEnd && slotStart < b.end);
      result.push({ start: slotStart, end: slotEnd, booked, past: slotStart < now });
    }
    return result;
  }, [mounted, selectedDate, parsedBookings]);

  const today = useMemo(() => startOfDay(new Date()), []);
  const maxDate = useMemo(
    () => startOfDay(new Date(today.getTime() + horizonDays * 24 * 60 * 60 * 1000)),
    [today, horizonDays],
  );
  const canGoPrev = selectedDate > today;
  const canGoNext = selectedDate < maxDate;

  function selectSlot(slot: Slot) {
    if (slot.booked || slot.past || !resource.isActive) return;
    setStart(toLocalInput(slot.start));
    setEnd(toLocalInput(slot.end));
    setFeedback(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId: resource.id,
          startsAt: new Date(start).toISOString(),
          endsAt: new Date(end).toISOString(),
          notes: notes || null,
        }),
      });
      const data = await response.json().catch(() => null);

      if (response.ok) {
        setFeedback({ kind: "success", message: "Booked. The schedule below has been updated." });
        setNotes("");
        router.refresh();
        return;
      }

      if (data?.kind === "conflict") {
        // The API's exclusion constraint rejected an overlap — likely a race with
        // another user. Surface it distinctly and refresh so the now-taken slot shows.
        setFeedback({
          kind: "conflict",
          message: "That time slot was just taken. The schedule below has been refreshed — please pick another time.",
        });
        router.refresh();
        return;
      }

      setFeedback({
        kind: data?.kind === "validation" ? "validation" : "error",
        message: data?.message ?? "Could not create the booking.",
      });
    } catch {
      setFeedback({ kind: "error", message: "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-3">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{resource.name}</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {resourceTypeLabel[resource.type]} · capacity {resource.capacity}
          </p>
        </div>
        {!resource.isActive && (
          <span className="rounded-full bg-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            Inactive — not bookable
          </span>
        )}
      </header>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_20rem]">
        {/* Timeline */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => canGoPrev && setSelectedDate(addDays(selectedDate, -1))}
              disabled={!canGoPrev}
              className="rounded-lg border border-zinc-300 px-2.5 py-1 text-sm disabled:opacity-40 dark:border-zinc-700"
            >
              ←
            </button>
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50" suppressHydrationWarning>
              {mounted ? selectedDate.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) : "…"}
            </span>
            <button
              type="button"
              onClick={() => canGoNext && setSelectedDate(addDays(selectedDate, 1))}
              disabled={!canGoNext}
              className="rounded-lg border border-zinc-300 px-2.5 py-1 text-sm disabled:opacity-40 dark:border-zinc-700"
            >
              →
            </button>
          </div>

          <ul className="divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {!mounted ? (
              <li className="px-4 py-6 text-center text-sm text-zinc-400">Loading schedule…</li>
            ) : (
              slots.map((slot) => {
                const selectable = !slot.booked && !slot.past && resource.isActive;
                return (
                  <li key={slot.start.toISOString()}>
                    <button
                      type="button"
                      onClick={() => selectSlot(slot)}
                      disabled={!selectable}
                      className={
                        "flex w-full items-center justify-between px-4 py-2.5 text-sm transition-colors " +
                        (selectable ? "hover:bg-emerald-50 dark:hover:bg-emerald-950/40" : "cursor-default")
                      }
                    >
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {slot.start.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                      </span>
                      {slot.booked ? (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                          Booked
                        </span>
                      ) : slot.past ? (
                        <span className="text-xs text-zinc-300 dark:text-zinc-600">Past</span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          Available
                        </span>
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        {/* Booking form */}
        <section>
          <div className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
            <h2 className="font-medium text-zinc-900 dark:text-zinc-50">Book this resource</h2>

            {feedback && (
              <p role="alert" className={"mt-3 rounded-lg px-3 py-2 text-sm " + feedbackClass(feedback.kind)}>
                {feedback.message}
              </p>
            )}

            <form onSubmit={onSubmit} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label htmlFor="start" className={labelClass}>Start</label>
                <input
                  id="start"
                  type="datetime-local"
                  required
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="end" className={labelClass}>End</label>
                <input
                  id="end"
                  type="datetime-local"
                  required
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="notes" className={labelClass}>Notes <span className="text-zinc-400">(optional)</span></label>
                <input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} className={fieldClass} />
              </div>

              <button type="submit" disabled={submitting || !resource.isActive} className={buttonClass}>
                {submitting ? "Booking…" : "Book slot"}
              </button>
              {!resource.isActive && (
                <p className="text-xs text-zinc-400">This resource is inactive and cannot be booked.</p>
              )}
            </form>
          </div>
          <p className="mt-3 text-xs text-zinc-400">Tip: click an available slot in the timeline to fill in the times.</p>
        </section>
      </div>
    </div>
  );
}

// --- date helpers (all in the viewer's local timezone) ---------------------

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function withHour(day: Date, hour: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0, 0, 0);
}
function addDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}
function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function feedbackClass(kind: Feedback["kind"]): string {
  switch (kind) {
    case "success":
      return "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
    case "conflict":
      return "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200 font-medium";
    default:
      return "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300";
  }
}
