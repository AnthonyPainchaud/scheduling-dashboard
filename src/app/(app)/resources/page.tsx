import type { ReactNode } from "react";
import Link from "next/link";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { NewResourceForm } from "@/components/resources/NewResourceForm";
import { getResources } from "@/lib/api/resources";
import { requireSessionToken } from "@/lib/auth/session";

export const metadata = { title: "Resources · Scheduling Dashboard" };

const PAGE_SIZE = 12;

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const token = await requireSessionToken();
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const result = await getResources(token, { page, pageSize: PAGE_SIZE });

  if (!result.ok) {
    return (
      <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
        Couldn&apos;t load resources: {result.error.message}
      </p>
    );
  }

  const { items, totalPages, totalCount } = result.data;

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Resources</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {totalCount} bookable {totalCount === 1 ? "resource" : "resources"}
          </p>
        </div>
        <NewResourceForm />
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          No resources yet. Create one to start booking.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4 text-sm">
          <PageLink page={page - 1} disabled={page <= 1}>← Prev</PageLink>
          <span className="text-zinc-500 dark:text-zinc-400">Page {page} of {totalPages}</span>
          <PageLink page={page + 1} disabled={page >= totalPages}>Next →</PageLink>
        </div>
      )}
    </div>
  );
}

function PageLink({ page, disabled, children }: { page: number; disabled: boolean; children: ReactNode }) {
  if (disabled) {
    return <span className="cursor-not-allowed text-zinc-300 dark:text-zinc-700">{children}</span>;
  }
  return (
    <Link href={`/resources?page=${page}`} className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">
      {children}
    </Link>
  );
}
