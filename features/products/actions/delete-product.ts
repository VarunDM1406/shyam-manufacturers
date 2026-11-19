"use server";

import { requireAdmin } from "@/features/admin/actions/get-admin-user";

import { createClient } from "@/lib/supabase/server";

export async function deleteProduct(id: string) {
  await requireAdmin();

  const supabase = await createClient();

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: true,
  };
}