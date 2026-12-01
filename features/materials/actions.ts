"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/admin/actions/get-admin-user";
import { createClient } from "@/lib/supabase/server";
import {
  MATERIAL_CATEGORIES,
  MATERIAL_UNITS,
  type Material,
  type MaterialMovement,
  type MovementType,
} from "./types";

const done = () => {
  revalidatePath("/admin/materials");
  revalidatePath("/admin");
};

export async function getMaterialsData() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: materials }, { data: movements }] = await Promise.all([
    supabase.from("materials").select("*").order("is_active", { ascending: false }).order("category").order("name"),
    supabase
      .from("material_movements")
      .select("*, material:materials ( name, unit ), worker:workers ( name )")
      .order("movement_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return {
    materials: (materials ?? []).map((m) => ({
      ...m,
      current_stock: Number(m.current_stock),
      reorder_level: Number(m.reorder_level),
    })) as Material[],
    movements: (movements ?? []).map((m) => ({
      ...m,
      quantity: Number(m.quantity),
      worker: Array.isArray(m.worker) ? m.worker[0] ?? null : m.worker,
    })) as MaterialMovement[],
  };
}

export async function saveMaterial(input: {
  id?: string;
  name: string;
  category: string;
  unit: string;
  gsm: number | null;
  reorder_level: number;
  is_active: boolean;
}) {
  await requireAdmin();

  const name = input.name.trim();
  if (name.length < 2) return { success: false, message: "Enter a material name." };
  if (!(input.category in MATERIAL_CATEGORIES)) return { success: false, message: "Pick a category." };
  if (!MATERIAL_UNITS.includes(input.unit as never)) return { success: false, message: "Pick a unit." };
  if (!(input.reorder_level >= 0)) return { success: false, message: "Reorder level must be 0 or more." };

  const row = {
    name: name.slice(0, 120),
    category: input.category,
    unit: input.unit,
    gsm: input.gsm && input.gsm > 0 ? Math.floor(input.gsm) : null,
    reorder_level: input.reorder_level,
    is_active: input.is_active,
    updated_at: new Date().toISOString(),
  };

  const supabase = await createClient();
  const { error } = input.id
    ? await supabase.from("materials").update(row).eq("id", input.id)
    : await supabase.from("materials").insert(row);

  if (error) return { success: false, message: error.message };
  done();
  return { success: true, message: "Material saved." };
}

/**
 * in: received quantity · out: used quantity · adjust: the stock you counted
 * (stored as the difference, so history still adds up).
 */
export async function recordMovement(input: {
  material_id: string;
  type: MovementType;
  quantity: number;
  supplier?: string;
  rate?: number | null;
  note?: string;
  movement_date?: string;
}) {
  await requireAdmin();

  if (!["in", "out", "adjust"].includes(input.type)) return { success: false, message: "Unknown entry type." };
  if (!Number.isFinite(input.quantity) || input.quantity < 0 || (input.type !== "adjust" && input.quantity === 0))
    return { success: false, message: "Enter a quantity above 0." };

  const supabase = await createClient();
  const { data: material } = await supabase
    .from("materials")
    .select("current_stock, unit")
    .eq("id", input.material_id)
    .maybeSingle();

  if (!material) return { success: false, message: "Material not found." };

  const current = Number(material.current_stock);
  const delta =
    input.type === "in" ? input.quantity : input.type === "out" ? -input.quantity : input.quantity - current;

  if (input.type === "out" && input.quantity > current) {
    return { success: false, message: `Only ${current} ${material.unit} in stock.` };
  }
  if (delta === 0) return { success: false, message: "Counted stock matches — nothing to change." };

  const date = input.movement_date && /^\d{4}-\d{2}-\d{2}$/.test(input.movement_date) ? input.movement_date : undefined;

  const { error } = await supabase.from("material_movements").insert({
    material_id: input.material_id,
    type: input.type,
    quantity: Math.round(delta * 100) / 100,
    supplier: input.type === "in" ? input.supplier?.trim().slice(0, 120) || null : null,
    rate: input.type === "in" && input.rate != null && input.rate >= 0 ? input.rate : null,
    note: input.note?.trim().slice(0, 500) || null,
    movement_date: date,
  });

  if (error) return { success: false, message: error.message };
  done();
  return { success: true, message: "Stock updated." };
}

export async function undoMovement(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("material_movements").delete().eq("id", id);
  if (error) return { success: false, message: error.message };
  done();
  return { success: true, message: "Entry removed and stock reversed." };
}
