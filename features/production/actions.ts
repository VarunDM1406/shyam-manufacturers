"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/admin/actions/get-admin-user";
import { createClient } from "@/lib/supabase/server";

export type ProductionLog = {
  id: string;
  log_date: string;
  shift: "day" | "night" | null;
  item_label: string;
  cups_produced: number;
  cups_rejected: number;
  cartons_packed: number;
  operator: string | null;
  notes: string | null;
  machine: { name: string } | null;
};

const done = () => {
  revalidatePath("/admin/production");
  revalidatePath("/admin");
};

export async function getProductionData() {
  await requireAdmin();
  const supabase = await createClient();

  const since = new Date();
  since.setDate(since.getDate() - 31);

  const [{ data: machines }, { data: variants }, { data: logs }] = await Promise.all([
    supabase.from("machines").select("id, name, is_active").order("name"),
    supabase
      .from("product_variants")
      .select("id, size, cups_per_carton, display_order, product:products ( name )")
      .eq("is_active", true)
      .order("display_order"),
    supabase
      .from("production_logs")
      .select("id, log_date, shift, item_label, cups_produced, cups_rejected, cartons_packed, operator, notes, machine:machines ( name )")
      .gte("log_date", since.toISOString().slice(0, 10))
      .order("log_date", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const items = (variants ?? [])
    .map((v) => {
      const product = Array.isArray(v.product) ? v.product[0] : v.product;
      return { id: v.id, label: `${product?.name ?? "Cup"} — ${v.size}`, cups_per_carton: v.cups_per_carton };
    })
    .sort((a, b) => a.label.localeCompare(b.label));

  return {
    machines: machines ?? [],
    items,
    logs: (logs ?? []).map((l) => ({
      ...l,
      machine: Array.isArray(l.machine) ? l.machine[0] ?? null : l.machine,
    })) as ProductionLog[],
  };
}

export async function addMachine(name: string) {
  await requireAdmin();
  const clean = name.trim().slice(0, 60);
  if (clean.length < 1) return { success: false, message: "Enter a machine name." };
  const supabase = await createClient();
  const { error } = await supabase.from("machines").insert({ name: clean });
  if (error) return { success: false, message: error.code === "23505" ? "That machine already exists." : error.message };
  done();
  return { success: true, message: "Machine added." };
}

export async function logProduction(input: {
  log_date: string;
  shift: string;
  machine_id: string;
  product_variant_id: string;
  cups_produced: number;
  cups_rejected: number;
  cartons_packed: number;
  operator: string;
  notes: string;
}) {
  await requireAdmin();

  const whole = (n: number) => Number.isInteger(n) && n >= 0;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.log_date)) return { success: false, message: "Pick a date." };
  if (!input.product_variant_id) return { success: false, message: "Pick the design and size." };
  if (!whole(input.cups_produced) || !whole(input.cups_rejected) || !whole(input.cartons_packed))
    return { success: false, message: "Cups and cartons must be whole numbers." };
  if (input.cups_produced === 0 && input.cartons_packed === 0)
    return { success: false, message: "Enter cups produced or cartons packed." };

  const supabase = await createClient();
  const { data: variant } = await supabase
    .from("product_variants")
    .select("size, product:products ( name )")
    .eq("id", input.product_variant_id)
    .maybeSingle();

  if (!variant) return { success: false, message: "That size no longer exists." };
  const product = Array.isArray(variant.product) ? variant.product[0] : variant.product;

  const { error } = await supabase.from("production_logs").insert({
    log_date: input.log_date,
    shift: input.shift === "day" || input.shift === "night" ? input.shift : null,
    machine_id: input.machine_id || null,
    product_variant_id: input.product_variant_id,
    item_label: `${product?.name ?? "Cup"} — ${variant.size}`,
    cups_produced: input.cups_produced,
    cups_rejected: input.cups_rejected,
    cartons_packed: input.cartons_packed,
    operator: input.operator.trim().slice(0, 80) || null,
    notes: input.notes.trim().slice(0, 500) || null,
  });

  if (error) return { success: false, message: error.message };
  done();
  revalidatePath("/admin/products");
  return {
    success: true,
    message: input.cartons_packed > 0
      ? `Logged. ${input.cartons_packed} cartons added to stock.`
      : "Logged.",
  };
}

export async function deleteProductionLog(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("production_logs").delete().eq("id", id);
  if (error) return { success: false, message: error.message };
  done();
  return { success: true, message: "Entry removed; packed cartons taken back out of stock." };
}
