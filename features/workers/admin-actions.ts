"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/admin/actions/get-admin-user";
import { createClient } from "@/lib/supabase/server";

export type WorkerRow = {
  id: string;
  name: string;
  is_active: boolean;
  locked_until: string | null;
  created_at: string;
};

export async function getWorkers(): Promise<WorkerRow[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("workers")
    .select("id, name, is_active, locked_until, created_at")
    .order("is_active", { ascending: false })
    .order("name");
  return data ?? [];
}

export async function saveWorker(input: { id?: string; name: string; pin?: string; is_active: boolean }) {
  await requireAdmin();

  const pin = input.pin?.trim() || null;
  if (pin && !/^\d{4}$/.test(pin)) return { success: false, message: "PIN must be exactly 4 digits." };
  if (!input.id && !pin) return { success: false, message: "Set a 4-digit PIN for the new worker." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_save_worker", {
    p_id: input.id ?? null,
    p_name: input.name,
    p_pin: pin,
    p_active: input.is_active,
  });

  if (error) return { success: false, message: error.message };
  revalidatePath("/admin/workers");
  return { success: true, message: input.id ? "Worker updated." : "Worker added. Share the PIN with them in person." };
}

// Their past production/stock entries stay; they just show no worker name.
export async function deleteWorker(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("workers").delete().eq("id", id);
  if (error) return { success: false, message: error.message };
  revalidatePath("/admin/workers");
  return { success: true, message: "Worker deleted." };
}
