"use client";

type Mode = "datetime" | "time" | "date";

function format(iso: string, mode: Mode): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  switch (mode) {
    case "time":
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    case "date":
      return date.toLocaleDateString([], { dateStyle: "medium" });
    default:
      return date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  }
}

/**
 * Renders an ISO timestamp in the viewer's local timezone. `suppressHydrationWarning`
 * absorbs the expected server-vs-client difference (the server formats in its own
 * timezone during SSR; the browser re-formats in the user's on hydration).
 */
export function Time({ iso, mode = "datetime" }: { iso: string; mode?: Mode }) {
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {format(iso, mode)}
    </time>
  );
}
