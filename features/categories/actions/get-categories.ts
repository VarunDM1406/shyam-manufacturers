"use server";

import { requireAdmin } from "@/features/admin/actions/get-admin-user";

import { createClient } from "@/lib/supabase/server";

export async function getCategories() {
  await requireAdmin();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  if (error) {
    console.error(error);
    return [];
  }

  return data;
}

export async function getCategory(id: string) {
  await requireAdmin();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return null;
  }

  return data;
}