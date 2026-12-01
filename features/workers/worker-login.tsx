"use client";

import { useState, useTransition } from "react";
import { Delete } from "lucide-react";
import { workerLogin } from "./portal-actions";

export default function WorkerLogin({ names }: { names: { id: string; name: string }[] }) {
  const [picked, setPicked] = useState<{ id: string; name: string } | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function press(key: string) {
    if (pending) return;
    setError("");
    const next = key === "del" ? pin.slice(0, -1) : (pin + key).slice(0, 4);
    setPin(next);
    if (next.length === 4 && picked) {
      startTransition(async () => {
        const result = await workerLogin(picked.id, next);
        // Full reload so the signed-in screen always appears straight away.
        if (result.success) window.location.replace("/worker");
        else {
          setError(result.message);
          setPin("");
        }
      });
    }
  }

  if (!picked) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Who&apos;s working?</h1>
        <p className="mt-1 text-slate-500">Tap your name.</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {names.map((n) => (
            <button key={n.id} type="button" onClick={() => setPicked(n)}
              className="rounded-2xl border-2 border-slate-200 bg-white px-4 py-6 text-lg font-semibold text-slate-800 active:border-blue-600 active:bg-blue-50">
              {n.name}
            </button>
          ))}
        </div>
        {names.length === 0 && (
          <p className="mt-6 rounded-xl bg-amber-50 p-4 text-amber-800">
            No workers set up yet. Ask the office to add you in Admin → Workers.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xs text-center">
      <button type="button" onClick={() => { setPicked(null); setPin(""); setError(""); }}
        className="text-sm text-blue-600 underline">
        ← Not {picked.name}?
      </button>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Hi {picked.name}</h1>
      <p className="mt-1 text-slate-500">Enter your 4-digit PIN</p>

      <div className="mt-6 flex justify-center gap-3" aria-label={`${pin.length} of 4 digits entered`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-4 w-4 rounded-full ${i < pin.length ? "bg-blue-600" : "bg-slate-200"}`} />
        ))}
      </div>

      <p className="mt-4 min-h-6 text-sm font-medium text-red-600" role="alert">
        {pending ? <span className="text-slate-500">Checking…</span> : error}
      </p>

      <div className="mt-2 grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((key) =>
          key === "" ? (
            <span key="blank" />
          ) : (
            <button key={key} type="button" onClick={() => press(key)} disabled={pending}
              aria-label={key === "del" ? "Delete" : key}
              className="flex h-16 items-center justify-center rounded-2xl bg-white text-2xl font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200 active:bg-blue-50 disabled:opacity-50">
              {key === "del" ? <Delete size={24} /> : key}
            </button>
          )
        )}
      </div>
    </div>
  );
}
