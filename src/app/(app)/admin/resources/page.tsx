import { AdminResourceRow } from "@/components/admin/AdminResourceRow";
import { NewResourceForm } from "@/components/resources/NewResourceForm";
import { ErrorState } from "@/components/ui/ErrorState";
import { getResources } from "@/lib/api/resources";
import { requireSessionToken } from "@/lib/auth/session";

export const metadata = { title: "Admin · Resources · Scheduling Dashboard" };

export default async function AdminResourcesPage() {
  const token = await requireSessionToken();
  const result = await getResources(token, { pageSize: 100 });

  if (!result.ok) {
    return <ErrorState message={result.error.message} retryHref="/admin/resources" />;
  }

  const { items, totalCount } = result.data;

  return (
    <div>
      <div className="mb-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {totalCount} {totalCount === 1 ? "resource" : "resources"}
        </p>
        <NewResourceForm />
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          No resources yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Name</th>
                <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Type</th>
                <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Capacity</th>
                <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {items.map((resource) => (
                <AdminResourceRow key={resource.id} resource={resource} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
