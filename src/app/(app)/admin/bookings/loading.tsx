import { TableSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div>
      <div className="mb-4 h-5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" aria-hidden />
      <TableSkeleton rows={6} cols={4} />
    </div>
  );
}
