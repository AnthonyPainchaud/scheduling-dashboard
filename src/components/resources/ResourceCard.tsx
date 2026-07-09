import Link from "next/link";
import { resourceTypeLabel } from "@/lib/labels";
import type { ResourceResponse } from "@/types/api";

export function ResourceCard({ resource }: { resource: ResourceResponse }) {
  return (
    <Link
      href={`/resources/${resource.id}`}
      className="flex flex-col rounded-xl border border-zinc-200 p-4 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium text-zinc-900 dark:text-zinc-50">{resource.name}</h3>
        {!resource.isActive && (
          <span className="shrink-0 rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            Inactive
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        {resourceTypeLabel[resource.type]} · capacity {resource.capacity}
      </p>
      {resource.description && (
        <p className="mt-2 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{resource.description}</p>
      )}
    </Link>
  );
}
