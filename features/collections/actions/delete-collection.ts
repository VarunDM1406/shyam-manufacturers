"use server";

import { requireAdmin } from "@/features/admin/actions/get-admin-user";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function deleteCollection(id: string) {
  await requireAdmin();

  const supabase = await createClient();

  const { error } = await supabase
    .from("collections")
    .delete()
    .eq("id", id);

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath("/admin/collections");

  return {
    success: true,
  };
}