"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Boxes, Factory, LogOut, Undo2 } from "lucide-react";
import {
  workerLogout,
  workerLogProduction,
  workerMaterialEntry,
  workerUndo,
  type WorkerContext,
} from "./portal-actions";

const field = "mt-1 w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-lg outline-none focus:border-blue-600";
const label = "block text-sm font-semibold text-slate-700";

const defaultShift = () => {
  const hour = Number(new Date().toLocaleString("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }));
  return hour >= 7 && hour < 19 ? "day" : "night";
};

export default function WorkerPortal({ ctx }: { ctx: WorkerContext }) {
  const router = useRouter();
  const [tab, setTab] = useState<"production" | "material">("production");
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const [prod, setProd] = useState({ variantId: "", machineId: "", shift: defaultShift(), cups: "", rejected: "", cartons: "", notes: "" });
  const [mat, setMat] = useState({ materialId: "", type: "out" as "in" | "out", quantity: "", note: "" });

  const item = ctx.items.find((i) => i.id === prod.variantId);
  const material = ctx.materials.find((m) => m.id === mat.materialId);

  function run(action: () => Promise<{ success: boolean; message: string }>, reset?: () => void) {
    startTransition(async () => {
      const result = await action();
      setToast({ ok: result.success, text: result.message });
      if (result.success) {
        reset?.();
        router.refresh();
      }
      if (!result.success && result.message.includes("sign in")) router.refresh();
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Signed in as</p>
          <p className="text-xl font-bold text-slate-900">{ctx.worker.name}</p>
        </div>
        <button type="button" onClick={() => startTransition(async () => { await workerLogout(); window.location.replace("/worker"); })}
          className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-2 font-medium text-slate-700">
          <LogOut size={18} /> Sign out
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-slate-200 p-1">
        {([["production", "Production", Factory], ["material", "Raw material", Boxes]] as const).map(([key, text, Icon]) => (
          <button key={key} type="button" onClick={() => { setTab(key); setToast(null); }}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 font-semibold ${tab === key ? "bg-white text-blue-700 shadow" : "text-slate-600"}`}>
            <Icon size={18} /> {text}
          </button>
        ))}
      </div>

      {toast && (
        <p role="status" className={`mt-4 rounded-xl px-4 py-3 font-medium ${toast.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>
          {toast.text}
        </p>
      )}

      {tab === "production" ? (
        <form className="mt-5 space-y-4" onSubmit={(e) => {
          e.preventDefault();
          run(() => workerLogProduction({ ...prod, cups: Number(prod.cups), rejected: Number(prod.rejected), cartons: Number(prod.cartons) }),
            () => setProd((p) => ({ ...p, cups: "", rejected: "", cartons: "", notes: "" })));
        }}>
          <label className={label}>
            Design &amp; size
            <select className={field} required value={prod.variantId} onChange={(e) => setProd({ ...prod, variantId: e.target.value })}>
              <option value="">Choose…</option>
              {ctx.items.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>
              Machine
              <select className={field} value={prod.machineId} onChange={(e) => setProd({ ...prod, machineId: e.target.value })}>
                <option value="">—</option>
                {ctx.machines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <label className={label}>
              Shift
              <select className={field} value={prod.shift} onChange={(e) => setProd({ ...prod, shift: e.target.value })}>
                <option value="day">Day</option>
                <option value="night">Night</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>
              Cups made
              <input className={field} type="number" inputMode="numeric" min={0} value={prod.cups}
                onChange={(e) => setProd({ ...prod, cups: e.target.value })} />
            </label>
            <label className={label}>
              Rejected
              <input className={field} type="number" inputMode="numeric" min={0} value={prod.rejected}
                onChange={(e) => setProd({ ...prod, rejected: e.target.value })} />
            </label>
          </div>
          <label className={label}>
            Cartons packed
            <input className={field} type="number" inputMode="numeric" min={0} value={prod.cartons}
              onChange={(e) => setProd({ ...prod, cartons: e.target.value })} />
            {item?.cups_per_carton ? (
              <span className="mt-1 block text-sm font-normal text-slate-500">
                1 carton = {item.cups_per_carton.toLocaleString("en-IN")} cups
              </span>
            ) : null}
          </label>
          <label className={label}>
            Note (optional)
            <input className={field} value={prod.notes} onChange={(e) => setProd({ ...prod, notes: e.target.value })} />
          </label>
          <button disabled={pending} className="w-full rounded-2xl bg-blue-600 py-4 text-lg font-bold text-white active:bg-blue-700 disabled:opacity-50">
            {pending ? "Saving…" : "Save production"}
          </button>
        </form>
      ) : (
        <form className="mt-5 space-y-4" onSubmit={(e) => {
          e.preventDefault();
          run(() => workerMaterialEntry({ ...mat, quantity: Number(mat.quantity) }),
            () => setMat((m) => ({ ...m, quantity: "", note: "" })));
        }}>
          <div className="grid grid-cols-2 gap-2">
            {([["out", "Used"], ["in", "Received"]] as const).map(([value, text]) => (
              <button key={value} type="button" onClick={() => setMat({ ...mat, type: value })}
                className={`rounded-xl border-2 py-3 font-semibold ${mat.type === value ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600"}`}>
                {text}
              </button>
            ))}
          </div>
          <label className={label}>
            Material
            <select className={field} required value={mat.materialId} onChange={(e) => setMat({ ...mat, materialId: e.target.value })}>
              <option value="">Choose…</option>
              {ctx.materials.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({Number(m.stock).toLocaleString("en-IN")} {m.unit} left)</option>
              ))}
            </select>
          </label>
          <label className={label}>
            Quantity {material && `(${material.unit})`}
            <input className={field} type="number" inputMode="decimal" min={0} step="0.01" required value={mat.quantity}
              onChange={(e) => setMat({ ...mat, quantity: e.target.value })} />
          </label>
          <label className={label}>
            Note (optional)
            <input className={field} placeholder={mat.type === "in" ? "Supplier, bill no…" : "Machine, reason…"} value={mat.note}
              onChange={(e) => setMat({ ...mat, note: e.target.value })} />
          </label>
          <button disabled={pending} className="w-full rounded-2xl bg-blue-600 py-4 text-lg font-bold text-white active:bg-blue-700 disabled:opacity-50">
            {pending ? "Saving…" : mat.type === "in" ? "Save stock received" : "Save stock used"}
          </button>
        </form>
      )}

      <section className="mt-8">
        <h2 className="font-semibold text-slate-900">Your entries today</h2>
        <ul className="mt-3 space-y-2">
          {ctx.today.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
              <div>
                <p className="font-medium text-slate-800">{entry.text}</p>
                <p className="text-xs text-slate-500">
                  {new Date(entry.at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}
                </p>
              </div>
              {Date.now() - new Date(entry.at).getTime() < 2 * 60 * 60 * 1000 && (
                <button type="button" disabled={pending} aria-label="Undo this entry"
                  onClick={() => run(() => workerUndo(entry.kind, entry.id))}
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-red-600 active:bg-red-50">
                  <Undo2 size={16} /> Undo
                </button>
              )}
            </li>
          ))}
        </ul>
        {ctx.today.length === 0 && <p className="mt-2 text-slate-500">Nothing logged yet today.</p>}
      </section>
    </div>
  );
}
