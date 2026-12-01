"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteWorker, saveWorker, type WorkerRow } from "./admin-actions";

const input = "w-full rounded-lg border px-3 py-2 text-sm";

export default function WorkersManager({ workers, portalUrl }: { workers: WorkerRow[]; portalUrl: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [form, setForm] = useState<{ id?: string; name: string; pin: string; is_active: boolean } | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    startTransition(async () => {
      const result = await saveWorker(form);
      setMessage(result.message);
      if (result.success) {
        setForm(null);
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border bg-white p-6">
        <h2 className="font-semibold">Worker portal</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Open this on the factory phone and add it to the home screen. Workers pick their
          name, enter their PIN, and log production or raw material in/out.
        </p>
        <p className="mt-3 select-all rounded-lg bg-neutral-50 px-4 py-2 font-mono text-sm">{portalUrl}</p>
      </section>

      {message && <p className="rounded-lg bg-neutral-100 px-4 py-2 text-sm">{message}</p>}

      <section className="rounded-2xl border bg-white">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="font-semibold">Workers</h2>
          <button type="button" onClick={() => setForm({ name: "", pin: "", is_active: true })}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white">
            + Add worker
          </button>
        </div>

        {form && (
          <form onSubmit={submit} className="grid gap-4 border-b bg-neutral-50 p-6 sm:grid-cols-4">
            <label className="text-sm sm:col-span-2">
              Name
              <input className={input} required minLength={2} maxLength={60} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="text-sm">
              {form.id ? "New PIN (leave blank to keep)" : "4-digit PIN"}
              <input className={input} inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
                required={!form.id} value={form.pin} autoComplete="off"
                onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, "") })} />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Can sign in
            </label>
            <div className="flex gap-2 sm:col-span-4 sm:justify-end">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button disabled={pending} className="rounded-lg bg-black px-4 py-2 text-sm text-white disabled:opacity-50">Save</button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Added</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {workers.map((w) => {
                const locked = w.locked_until && new Date(w.locked_until) > new Date();
                return (
                  <tr key={w.id} className="border-t">
                    <td className="px-6 py-3 font-medium">{w.name}</td>
                    <td className="px-6 py-3">
                      {!w.is_active ? (
                        <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs">Switched off</span>
                      ) : locked ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">Locked (wrong PINs)</span>
                      ) : (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">Active</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-neutral-500">{new Date(w.created_at).toLocaleDateString("en-IN")}</td>
                    <td className="px-6 py-3 text-right">
                      <button type="button" className="text-sm underline"
                        onClick={() => setForm({ id: w.id, name: w.name, pin: "", is_active: w.is_active })}>
                        Edit / reset PIN
                      </button>
                      <button type="button" disabled={pending} className="ml-4 text-sm text-red-600 underline"
                        onClick={() => {
                          if (!confirm(`Delete ${w.name}? Their past entries stay, without a name.`)) return;
                          startTransition(async () => {
                            const result = await deleteWorker(w.id);
                            setMessage(result.message);
                            if (result.success) router.refresh();
                          });
                        }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {workers.length === 0 && <p className="p-6 text-sm text-neutral-500">No workers yet. Add the first one above.</p>}
        </div>
      </section>
    </div>
  );
}
