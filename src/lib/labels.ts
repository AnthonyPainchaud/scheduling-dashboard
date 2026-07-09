import type { BookingStatus, ResourceType } from "@/types/api";

export const resourceTypeLabel: Record<ResourceType, string> = {
  MeetingRoom: "Meeting room",
  Equipment: "Equipment",
  Appointment: "Appointment",
  Other: "Other",
};

/** Tailwind classes for a booking-status badge. */
export const bookingStatusBadge: Record<BookingStatus, string> = {
  Confirmed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  Cancelled: "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};
