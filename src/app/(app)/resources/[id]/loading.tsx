import { AvailabilitySkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div>
      <div className="h-5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" aria-hidden />
      <AvailabilitySkeleton />
    </div>
  );
}
