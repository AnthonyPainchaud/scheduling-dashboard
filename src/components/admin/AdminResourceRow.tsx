"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { fieldClass } from "@/components/auth/formStyles";
import { resourceTypeLabel } from "@/lib/labels";
import { RESOURCE_TYPES, type ResourceResponse, type ResourceType } from "@/types/api";

export function AdminResourceRow({ resource }: { resource: ResourceResponse }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(resource.name);
  const [type, setType] = useState<ResourceType>(resource.type);
  const [capacity, setCapacity] = useState(resource.capacity);
  const [isActive, setIsActive] = useState(resource.isActive);
  const [description, setDescription] = useState(resource.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function cancelEdit() {
    setEditing(false);
    setName(resource.name);
    setType(resource.type);
    setCapacity(resource.capacity);
    setIsActive(resource.isActive);
    setDescription(resource.description ?? "");
    setError(null);
  }

  async function save() {
    setError(null);
    setBusy(true);
    try {
      const response = await fetch(`/api/resources/${resource.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type, capacity, isActive, description }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.message ?? "Could not update the resource.");
        return;
      }
      setEditing(false);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete "${resource.name}"? This cannot be undone.`)) return;
    setError(null);
    setBusy(true);
    try {
      const response = await fetch(`/api/resources/${resource.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.message ?? "Could not delete the resource.");
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <tr className="border-b border-zinc-100 dark:border-zinc-800">
        <td colSpan={5} className="px-4 py-3">
          <div className="space-y-3 rounded-lg bg-zinc-50 p-4 dark:bg-zinc-900">
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                {error}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className={fieldClass} />
              <select value={type} onChange={(e) => setType(e.target.value as ResourceType)} className={fieldClass}>
                {RESOURCE_TYPES.map((t) => (
                  <option key={t} value={t}>{resourceTypeLabel[t]}</option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                placeholder="Capacity"
                className={fieldClass}
              />
              <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                Active
              </label>
            </div>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              className={fieldClass}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={save}
                disabled={busy}
                className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
              >
                {busy ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                disabled={busy}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-b border-zinc-100 dark:border-zinc-800">
      <td className="px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-50">{resource.name}</td>
      <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">{resourceTypeLabel[resource.type]}</td>
      <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-400">{resource.capacity}</td>
      <td className="px-4 py-3">
        <span
          className={
            "rounded-full px-2 py-0.5 text-xs font-medium " +
            (resource.isActive
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400")
          }
        >
          {resource.isActive ? "Active" : "Inactive"}
        </span>
      </td>
      <td className="px-4 py-3 text-right text-sm">
        {error && <div role="alert" className="mb-1 text-red-600 dark:text-red-400">{error}</div>}
        <button type="button" onClick={() => setEditing(true)} className="font-medium text-zinc-700 hover:underline dark:text-zinc-300">
          Edit
        </button>
        <span className="mx-2 text-zinc-300 dark:text-zinc-700">·</span>
        <button type="button" onClick={remove} disabled={busy} className="font-medium text-red-600 hover:underline disabled:opacity-60 dark:text-red-400">
          Delete
        </button>
      </td>
    </tr>
  );
}
