"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClass, fieldClass, labelClass } from "@/components/auth/formStyles";
import { resourceTypeLabel } from "@/lib/labels";
import { RESOURCE_TYPES, type ResourceType } from "@/types/api";

export function NewResourceForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<ResourceType>("MeetingRoom");
  const [capacity, setCapacity] = useState(1);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function reset() {
    setName("");
    setType("MeetingRoom");
    setCapacity(1);
    setDescription("");
    setError(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type, capacity, description }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.message ?? "Could not create the resource.");
        return;
      }
      reset();
      setOpen(false);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={buttonClass + " w-auto"}>
        New resource
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-md space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-zinc-900 dark:text-zinc-50">New resource</h3>
        <button
          type="button"
          onClick={() => { setOpen(false); reset(); }}
          className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Cancel
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="res-name" className={labelClass}>Name</label>
        <input id="res-name" required value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="res-type" className={labelClass}>Type</label>
          <select
            id="res-type"
            value={type}
            onChange={(e) => setType(e.target.value as ResourceType)}
            className={fieldClass}
          >
            {RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>{resourceTypeLabel[t]}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="res-capacity" className={labelClass}>Capacity</label>
          <input
            id="res-capacity"
            type="number"
            min={0}
            required
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            className={fieldClass}
          />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="res-desc" className={labelClass}>Description <span className="text-zinc-400">(optional)</span></label>
        <input id="res-desc" value={description} onChange={(e) => setDescription(e.target.value)} className={fieldClass} />
      </div>

      <button type="submit" disabled={submitting} className={buttonClass}>
        {submitting ? "Creating…" : "Create resource"}
      </button>
    </form>
  );
}
