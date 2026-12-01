"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addMachine, deleteProductionLog, logProduction, type ProductionLog } from "./actions";

const input = "w-full rounded-lg border px-3 py-2 text-sm";
const n = (v: number) => v.toLocaleString("en-IN");
// Local date (IST), not UTC — after midnight UTC would still be "yesterday".
const today = () => new Date().toLocaleDateString("en-CA");

export default function ProductionManager({
  machines,
  items,
  logs,
}: {
  machines: { id: string; name: string; is_active: boolean }[];
  items: { id: string; label: string; cups_per_carton: number | null }[];
  logs: ProductionLog[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [newMachine, setNewMachine] = useState("");
  const [form, setForm] = useState({
    log_date: today(),
    shift: "day",
    machine_id: machines.find((m) => m.is_active)?.id ?? "",
    product_variant_id: "",
    cups_produced: "",
    cups_rejected: "",
    cartons_packed: "",
    operator: "",
    notes: "",
  });

  const item = items.find((i) => i.id === form.product_variant_id);
  const goodCups = Math.max(0, Number(form.cups_produced || 0) - Number(form.cups_rejected || 0));

  const summary = useMemo(() => {
    const t = today();
    const month = t.slice(0, 7);
    const sum = (rows: ProductionLog[]) => ({
      made: rows.reduce((s, r) => s + r.cups_produced, 0),
      rejected: rows.reduce((s, r) => s + r.cups_rejected, 0),
      cartons: rows.reduce((s, r) => s + r.cartons_packed, 0),
    });
    return {
      today: sum(logs.filter((l) => l.log_date === t)),
      month: sum(logs.filter((l) => l.log_date.startsWith(month))),
    };
  }, [logs]);

  function run(action: () => Promise<{ success: boolean; message: string }>, after?: () => void) {
    startTransition(async () => {
      const result = await action();
      setMessage(result.message);
      if (result.success) {
        after?.();
        router.refresh();
      }
    });
  }

  const rejectRate = (s: { made: number; rejected: number }) =>
    s.made > 0 ? `${((s.rejected / s.made) * 100).toFixed(1)}% rejected` : "—";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {([["Today", summary.today], ["This month", summary.month]] as const).map(([label, s]) => (
          <div key={label} className="rounded-2xl border bg-white p-6">
            <p className="text-sm text-neutral-500">{label}</p>
            <p className="mt-2 text-3xl font-bold">{n(s.made)} cups</p>
            <p className="mt-1 text-sm text-neutral-500">
              {n(s.cartons)} cartons packed · {rejectRate(s)}
            </p>
          </div>
        ))}
      </div>

      {message && <p className="rounded-lg bg-neutral-100 px-4 py-2 text-sm">{message}</p>}

      <section className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-semibold">Log production</h2>
        <p className="mb-4 text-sm text-neutral-500">
          Cartons packed are added to that size&apos;s stock automatically.
        </p>

        <form
          className="grid gap-4 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () =>
                logProduction({
                  ...form,
                  cups_produced: Number(form.cups_produced || 0),
                  cups_rejected: Number(form.cups_rejected || 0),
                  cartons_packed: Number(form.cartons_packed || 0),
                }),
              () => setForm((c) => ({ ...c, cups_produced: "", cups_rejected: "", cartons_packed: "", notes: "" }))
            );
          }}
        >
          <label className="text-sm">
            Date
            <input className={input} type="date" value={form.log_date} required
              onChange={(e) => setForm({ ...form, log_date: e.target.value })} />
          </label>
          <label className="text-sm">
            Shift
            <select className={input} value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>
              <option value="day">Day</option>
              <option value="night">Night</option>
            </select>
          </label>
          <label className="text-sm">
            Machine
            <select className={input} value={form.machine_id} onChange={(e) => setForm({ ...form, machine_id: e.target.value })}>
              <option value="">—</option>
              {machines.filter((m) => m.is_active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label className="text-sm">
            Operator
            <input className={input} value={form.operator} onChange={(e) => setForm({ ...form, operator: e.target.value })} />
          </label>
          <label className="text-sm md:col-span-2">
            Design &amp; size
            <select className={input} required value={form.product_variant_id}
              onChange={(e) => setForm({ ...form, product_variant_id: e.target.value })}>
              <option value="">Choose…</option>
              {items.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </label>
          <label className="text-sm">
            Cups produced
            <input className={input} type="number" min={0} value={form.cups_produced}
              onChange={(e) => setForm({ ...form, cups_produced: e.target.value })} />
          </label>
          <label className="text-sm">
            Cups rejected
            <input className={input} type="number" min={0} value={form.cups_rejected}
              onChange={(e) => setForm({ ...form, cups_rejected: e.target.value })} />
          </label>
          <label className="text-sm">
            Cartons packed
            <input className={input} type="number" min={0} value={form.cartons_packed}
              onChange={(e) => setForm({ ...form, cartons_packed: e.target.value })} />
            {item?.cups_per_carton && goodCups > 0 && (
              <span className="mt-1 block text-xs text-neutral-500">
                {n(goodCups)} good cups ≈ {Math.floor(goodCups / item.cups_per_carton)} cartons of {n(item.cups_per_carton)}
              </span>
            )}
          </label>
          <label className="text-sm md:col-span-2">
            Notes
            <input className={input} value={form.notes} placeholder="Breakdown, paper batch, etc."
              onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>
          <div className="flex items-end">
            <button disabled={pending} className="w-full rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              Save
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
          <h2 className="font-semibold">Last 30 days</h2>
          <form className="flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            run(() => addMachine(newMachine), () => setNewMachine(""));
          }}>
            <input className="rounded-lg border px-3 py-1.5 text-sm" placeholder="New machine name"
              value={newMachine} onChange={(e) => setNewMachine(e.target.value)} />
            <button disabled={pending} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-neutral-50">+ Machine</button>
          </form>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left">
              <tr>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Machine</th>
                <th className="px-6 py-3 font-medium">Design &amp; size</th>
                <th className="px-6 py-3 text-right font-medium">Cups</th>
                <th className="px-6 py-3 text-right font-medium">Rejected</th>
                <th className="px-6 py-3 text-right font-medium">Cartons</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-t align-top">
                  <td className="whitespace-nowrap px-6 py-3">
                    {new Date(l.log_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    {l.shift && <span className="block text-xs capitalize text-neutral-500">{l.shift}</span>}
                  </td>
                  <td className="px-6 py-3">{l.machine?.name ?? "—"}{l.operator && <span className="block text-xs text-neutral-500">{l.operator}</span>}</td>
                  <td className="px-6 py-3">{l.item_label}{l.notes && <span className="block text-xs text-neutral-500">{l.notes}</span>}</td>
                  <td className="px-6 py-3 text-right">{n(l.cups_produced)}</td>
                  <td className="px-6 py-3 text-right">{n(l.cups_rejected)}</td>
                  <td className="px-6 py-3 text-right">{n(l.cartons_packed)}</td>
                  <td className="px-6 py-3 text-right">
                    <button type="button" disabled={pending} className="text-xs text-red-600 underline"
                      onClick={() => confirm("Delete this entry? Its packed cartons will be removed from stock.") && run(() => deleteProductionLog(l.id))}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length === 0 && <p className="p-6 text-sm text-neutral-500">No production logged in the last 30 days.</p>}
        </div>
      </section>
    </div>
  );
}
