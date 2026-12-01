"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { recordMovement, saveMaterial, undoMovement } from "./actions";
import {
  MATERIAL_CATEGORIES,
  MATERIAL_UNITS,
  type Material,
  type MaterialMovement,
  type MovementType,
} from "./types";

const input = "w-full rounded-lg border px-3 py-2 text-sm";
// Local date (IST), not UTC — after midnight UTC would still be "yesterday".
const today = () => new Date().toLocaleDateString("en-CA");
const qty = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

const blankMaterial = {
  name: "",
  category: "paperboard",
  unit: "kg",
  gsm: null as number | null,
  reorder_level: 0,
  is_active: true,
};

export default function MaterialsManager({
  materials,
  movements,
}: {
  materials: Material[];
  movements: MaterialMovement[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const active = materials.filter((m) => m.is_active);
  const [entry, setEntry] = useState({
    material_id: active[0]?.id ?? "",
    type: "in" as MovementType,
    quantity: "",
    supplier: "",
    rate: "",
    note: "",
    movement_date: today(),
  });
  const [editing, setEditing] = useState<(typeof blankMaterial & { id?: string }) | null>(null);

  const selected = materials.find((m) => m.id === entry.material_id);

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

  return (
    <div className="space-y-6">
      {message && <p className="rounded-lg bg-neutral-100 px-4 py-2 text-sm">{message}</p>}

      {/* Stock entry */}
      <section className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-semibold">Record stock</h2>
        <p className="mb-4 text-sm text-neutral-500">
          <b>Received</b> adds stock, <b>Used</b> takes it out, <b>Stock count</b> sets it to what you counted.
        </p>

        <form
          className="grid gap-4 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () =>
                recordMovement({
                  material_id: entry.material_id,
                  type: entry.type,
                  quantity: Number(entry.quantity),
                  supplier: entry.supplier,
                  rate: entry.rate === "" ? null : Number(entry.rate),
                  note: entry.note,
                  movement_date: entry.movement_date,
                }),
              () => setEntry((c) => ({ ...c, quantity: "", supplier: "", rate: "", note: "" }))
            );
          }}
        >
          <label className="text-sm md:col-span-2">
            Material
            <select className={input} value={entry.material_id}
              onChange={(e) => setEntry({ ...entry, material_id: e.target.value })}>
              {active.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {qty(m.current_stock)} {m.unit}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Entry
            <select className={input} value={entry.type}
              onChange={(e) => setEntry({ ...entry, type: e.target.value as MovementType })}>
              <option value="in">Received</option>
              <option value="out">Used</option>
              <option value="adjust">Stock count</option>
            </select>
          </label>
          <label className="text-sm">
            {entry.type === "adjust" ? "Counted stock" : "Quantity"} {selected && `(${selected.unit})`}
            <input className={input} type="number" min={0} step="0.01" required value={entry.quantity}
              onChange={(e) => setEntry({ ...entry, quantity: e.target.value })} />
          </label>
          {entry.type === "in" && (
            <>
              <label className="text-sm md:col-span-2">
                Supplier
                <input className={input} value={entry.supplier}
                  onChange={(e) => setEntry({ ...entry, supplier: e.target.value })} />
              </label>
              <label className="text-sm">
                Rate per {selected?.unit ?? "unit"} (₹)
                <input className={input} type="number" min={0} step="0.01" value={entry.rate}
                  onChange={(e) => setEntry({ ...entry, rate: e.target.value })} />
              </label>
            </>
          )}
          <label className="text-sm">
            Date
            <input className={input} type="date" value={entry.movement_date}
              onChange={(e) => setEntry({ ...entry, movement_date: e.target.value })} />
          </label>
          <label className="text-sm md:col-span-3">
            Note
            <input className={input} value={entry.note} placeholder="Bill no, machine, reason…"
              onChange={(e) => setEntry({ ...entry, note: e.target.value })} />
          </label>
          <div className="flex items-end">
            <button disabled={pending || !entry.material_id}
              className="w-full rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              Save entry
            </button>
          </div>
        </form>
      </section>

      {/* Materials list */}
      <section className="rounded-2xl border bg-white">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="font-semibold">Materials</h2>
          <button type="button" onClick={() => setEditing({ ...blankMaterial })}
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-neutral-50">
            + Add material
          </button>
        </div>

        {editing && (
          <form
            className="grid gap-4 border-b bg-neutral-50 p-6 md:grid-cols-6"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => saveMaterial(editing), () => setEditing(null));
            }}
          >
            <label className="text-sm md:col-span-2">
              Name
              <input className={input} required value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </label>
            <label className="text-sm">
              Category
              <select className={input} value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {Object.entries(MATERIAL_CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label className="text-sm">
              Unit
              <select className={input} value={editing.unit}
                onChange={(e) => setEditing({ ...editing, unit: e.target.value })}>
                {MATERIAL_UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </label>
            <label className="text-sm">
              GSM
              <input className={input} type="number" min={1} value={editing.gsm ?? ""}
                onChange={(e) => setEditing({ ...editing, gsm: e.target.value ? Number(e.target.value) : null })} />
            </label>
            <label className="text-sm">
              Reorder below
              <input className={input} type="number" min={0} step="0.01" value={editing.reorder_level}
                onChange={(e) => setEditing({ ...editing, reorder_level: Number(e.target.value) })} />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editing.is_active}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
              In use
            </label>
            <div className="flex gap-2 md:col-span-5 md:justify-end">
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button disabled={pending} className="rounded-lg bg-black px-4 py-2 text-sm text-white disabled:opacity-50">Save material</button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left">
              <tr>
                <th className="px-6 py-3 font-medium">Material</th>
                <th className="px-6 py-3 font-medium">Category</th>
                <th className="px-6 py-3 text-right font-medium">In stock</th>
                <th className="px-6 py-3 text-right font-medium">Reorder below</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {materials.map((m) => {
                const low = m.is_active && m.current_stock <= m.reorder_level;
                return (
                  <tr key={m.id} className={`border-t ${m.is_active ? "" : "text-neutral-400"}`}>
                    <td className="px-6 py-3 font-medium">
                      {m.name}
                      {m.gsm ? <span className="ml-2 text-xs text-neutral-500">{m.gsm} GSM</span> : null}
                    </td>
                    <td className="px-6 py-3">{MATERIAL_CATEGORIES[m.category]}</td>
                    <td className={`px-6 py-3 text-right font-semibold ${low ? "text-red-600" : ""}`}>
                      {qty(m.current_stock)} {m.unit}
                      {low && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs">Reorder</span>}
                    </td>
                    <td className="px-6 py-3 text-right">{qty(m.reorder_level)} {m.unit}</td>
                    <td className="px-6 py-3 text-right">
                      <button type="button" className="text-sm underline"
                        onClick={() => setEditing({ id: m.id, name: m.name, category: m.category, unit: m.unit, gsm: m.gsm, reorder_level: m.reorder_level, is_active: m.is_active })}>
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {materials.length === 0 && <p className="p-6 text-sm text-neutral-500">No materials yet.</p>}
        </div>
      </section>

      {/* History */}
      <section className="rounded-2xl border bg-white">
        <h2 className="border-b px-6 py-4 font-semibold">Recent entries</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <tbody>
              {movements.map((mv) => (
                <tr key={mv.id} className="border-t first:border-0">
                  <td className="whitespace-nowrap px-6 py-3 text-neutral-500">
                    {new Date(mv.movement_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </td>
                  <td className="px-6 py-3">{mv.material?.name}</td>
                  <td className={`whitespace-nowrap px-6 py-3 text-right font-medium ${mv.quantity > 0 ? "text-green-700" : "text-red-600"}`}>
                    {mv.quantity > 0 ? "+" : ""}{qty(mv.quantity)} {mv.material?.unit}
                  </td>
                  <td className="px-6 py-3 text-neutral-500">
                    {{ in: "Received", out: "Used", adjust: "Stock count" }[mv.type]}
                    {mv.supplier && ` · ${mv.supplier}`}
                    {mv.rate != null && ` · ₹${mv.rate}/${mv.material?.unit}`}
                    {mv.note && ` · ${mv.note}`}
                    {mv.worker && ` · by ${mv.worker.name}`}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button type="button" disabled={pending} className="text-xs text-red-600 underline"
                      onClick={() => confirm("Remove this entry? Its stock change will be reversed.") && run(() => undoMovement(mv.id))}>
                      Undo
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {movements.length === 0 && <p className="p-6 text-sm text-neutral-500">No stock entries yet.</p>}
        </div>
      </section>
    </div>
  );
}
