"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { checkSpam, TOO_MANY_ATTEMPTS } from "@/lib/spam-guard";

// The token lives only in an httpOnly cookie; the browser's JavaScript never sees it.
const COOKIE = "shyam-worker";

export type WorkerContext = {
  worker: { id: string; name: string };
  items: { id: string; label: string; cups_per_carton: number | null }[];
  machines: { id: string; name: string }[];
  materials: { id: string; name: string; unit: string; stock: number }[];
  today: { kind: "production" | "material"; id: string; at: string; text: string }[];
};

type Result = { success: boolean; message: string };

async function token() {
  return (await cookies()).get(COOKIE)?.value ?? "";
}

// Postgres raises plain-language messages; pass those through, hide anything else.
function friendly(error: { message: string; code?: string } | null, fallback: string): Result {
  if (!error) return { success: true, message: fallback };
  return { success: false, message: error.code === "P0001" ? error.message : "Something went wrong. Try again." };
}

export async function getWorkerNames() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("worker_names");
  return (data ?? []) as { id: string; name: string }[];
}

export async function getWorkerContext(): Promise<WorkerContext | null> {
  const t = await token();
  if (!t) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("worker_context", { p_token: t });
  return (data as WorkerContext | null) ?? null;
}

export async function workerLogin(workerId: string, pin: string): Promise<Result> {
  // Per-device limit on top of the per-worker lockout in the database.
  const spam = await checkSpam(new FormData(), { action: "worker-login", limit: 15, windowMs: 15 * 60 * 1000 });
  if (spam.blocked) return { success: false, message: TOO_MANY_ATTEMPTS };
  if (!/^\d{4}$/.test(pin)) return { success: false, message: "Enter your 4-digit PIN." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("worker_login", { p_worker_id: workerId, p_pin: pin });
  if (error || !data) return friendly(error ?? { message: "Wrong PIN", code: "P0001" }, "");

  (await cookies()).set(COOKIE, data as string, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/worker",
    maxAge: 14 * 60 * 60,
  });
  return { success: true, message: "Signed in." };
}

export async function workerLogout() {
  const t = await token();
  if (t) {
    const supabase = await createClient();
    await supabase.rpc("worker_logout", { p_token: t });
  }
  (await cookies()).delete({ name: COOKIE, path: "/worker" });
}

export async function workerLogProduction(input: {
  variantId: string;
  machineId: string;
  shift: string;
  cups: number;
  rejected: number;
  cartons: number;
  notes: string;
}): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("worker_log_production", {
    p_token: await token(),
    p_variant_id: input.variantId || null,
    p_machine_id: input.machineId || null,
    p_shift: input.shift,
    p_cups: Math.floor(input.cups) || 0,
    p_rejected: Math.floor(input.rejected) || 0,
    p_cartons: Math.floor(input.cartons) || 0,
    p_notes: input.notes,
  });
  revalidatePath("/worker");
  return friendly(error, input.cartons > 0 ? `Saved. ${Math.floor(input.cartons)} cartons added to stock.` : "Saved.");
}

export async function workerMaterialEntry(input: {
  materialId: string;
  type: "in" | "out";
  quantity: number;
  note: string;
}): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("worker_material_entry", {
    p_token: await token(),
    p_material_id: input.materialId || null,
    p_type: input.type,
    p_quantity: input.quantity,
    p_note: input.note,
  });
  revalidatePath("/worker");
  return friendly(error, input.type === "in" ? "Stock received saved." : "Stock used saved.");
}

export async function workerUndo(kind: "production" | "material", id: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("worker_undo", { p_token: await token(), p_kind: kind, p_id: id });
  revalidatePath("/worker");
  return friendly(error, "Entry undone.");
}
