"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/admin/actions/get-admin-user";
import { createClient } from "@/lib/supabase/server";
import { syncProductFromVariants } from "../services/sync-product";

export type VariantInput = {
  id?: string;
  size: string;
  sku: string;
  price: number;
  cups_per_carton: number | null;
  stock_quantity: number;
  display_order: number;
  is_active: boolean;
};

export async function getVariants(productId: string) {
  await requireAdmin();

  const supabase = await createClient();

  const { data } = await supabase
    .from("product_variants")
    .select("id, size, sku, price, cups_per_carton, stock_quantity, display_order, is_active")
    .eq("product_id", productId)
    .order("display_order")
    .order("created_at");

  return data ?? [];
}

function validate(input: VariantInput): string | null {
  if (!input.size?.trim()) return "Size is required (e.g. 150 ml).";
  if (!input.sku?.trim()) return "SKU is required.";
  if (!Number.isFinite(input.price) || input.price < 0) return "Price must be 0 or more.";
  if (!Number.isInteger(input.stock_quantity) || input.stock_quantity < 0)
    return "Stock must be a whole number of cartons.";
  if (
    input.cups_per_carton !== null &&
    (!Number.isInteger(input.cups_per_carton) || input.cups_per_carton < 1)
  )
    return "Cups per carton must be a whole number above 0.";
  return null;
}

export async function saveVariant(productId: string, input: VariantInput) {
  await requireAdmin();

  const problem = validate(input);
  if (problem) return { success: false, message: problem };

  const supabase = await createClient();

  const row = {
    product_id: productId,
    size: input.size.trim(),
    sku: input.sku.trim(),
    price: input.price,
    cups_per_carton: input.cups_per_carton,
    stock_quantity: input.stock_quantity,
    display_order: input.display_order,
    is_active: input.is_active,
  };

  const { error } = input.id
    ? await supabase.from("product_variants").update(row).eq("id", input.id).eq("product_id", productId)
    : await supabase.from("product_variants").insert(row);

  if (error) return { success: false, message: error.message };

  await syncProductFromVariants(supabase, productId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/shop");

  return { success: true, message: "Size saved." };
}

export async function deleteVariant(productId: string, variantId: string) {
  await requireAdmin();

  const supabase = await createClient();

  const { error } = await supabase
    .from("product_variants")
    .delete()
    .eq("id", variantId)
    .eq("product_id", productId);

  if (error) return { success: false, message: error.message };

  await syncProductFromVariants(supabase, productId);
  revalidatePath(`/admin/products/${productId}`);

  return { success: true, message: "Size removed." };
}
