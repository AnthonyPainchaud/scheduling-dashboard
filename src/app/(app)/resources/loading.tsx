import { ResourceGridSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div>
      <div className="mb-6 h-16" aria-hidden />
      <ResourceGridSkeleton />
    </div>
  );
}
