/**
 * Consistent "couldn't load this" panel for server components whose data
 * fetch failed. `retryHref` defaults to the current path — a plain link
 * (not a client "Retry" button) so it works even before hydration.
 */
export function ErrorState({
  title = "Couldn't load this page",
  message,
  retryHref,
}: {
  title?: string;
  message: string;
  retryHref?: string;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-6 text-center dark:border-red-900 dark:bg-red-950">
      <p className="text-sm font-medium text-red-800 dark:text-red-200">{title}</p>
      <p className="mt-1 text-sm text-red-700 dark:text-red-300">{message}</p>
      {retryHref && (
        <a
          href={retryHref}
          className="mt-4 inline-block rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-800 transition-colors hover:bg-red-100 dark:border-red-800 dark:text-red-200 dark:hover:bg-red-900"
        >
          Try again
        </a>
      )}
    </div>
  );
}
