"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveDispatch, type DispatchInput } from "../actions/save-dispatch";

const input = "mt-1 w-full rounded-lg border px-3 py-2 text-sm";

export default function DispatchForm({
  orderId,
  initial,
  shipped,
  stockDeducted,
}: {
  orderId: string;
  initial: DispatchInput;
  shipped: boolean;
  stockDeducted: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(markShipped: boolean) {
    startTransition(async () => {
      const result = await saveDispatch(orderId, form, markShipped);
      setMessage(result.message);
      if (result.success) router.refresh();
    });
  }

  const set = (key: keyof DispatchInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  return (
    <div className="rounded-2xl border bg-white p-6">
      <h2 className="text-lg font-semibold">Dispatch</h2>
      <p className="mt-1 text-xs text-gray-500">
        {stockDeducted ? "Cartons already taken out of stock." : "Stock is reduced when you mark it shipped."}
      </p>

      <div className="mt-4 space-y-3 text-sm">
        <label className="block">
          Transporter
          <input className={input} value={form.transporter} onChange={set("transporter")} />
        </label>
        <label className="block">
          Vehicle number
          <input className={`${input} uppercase`} placeholder="PB11AB1234" value={form.vehicle_number} onChange={set("vehicle_number")} />
        </label>
        <label className="block">
          LR / bilty number
          <input className={input} value={form.lr_number} onChange={set("lr_number")} />
        </label>
        <label className="block">
          Dispatch date
          <input className={input} type="date" value={form.dispatched_on} onChange={set("dispatched_on")} />
        </label>
        <label className="block">
          Note
          <input className={input} value={form.dispatch_note} onChange={set("dispatch_note")} />
        </label>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button type="button" disabled={pending} onClick={() => submit(false)}
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50">
          Save details
        </button>
        {!shipped && (
          <button type="button" disabled={pending} onClick={() => submit(true)}
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            Save &amp; mark shipped
          </button>
        )}
      </div>

      {message && <p className="mt-3 text-sm text-gray-600">{message}</p>}
    </div>
  );
}
