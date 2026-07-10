import { TableSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div>
      <div className="mb-4 h-8 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" aria-hidden />
      <TableSkeleton rows={5} cols={5} />
    </div>
  );
}
