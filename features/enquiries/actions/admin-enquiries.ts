"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/admin/actions/get-admin-user";
import { createClient } from "@/lib/supabase/server";
import { ENQUIRY_STATUSES, type Enquiry, type EnquiryStatus } from "../types";

export async function getEnquiries(status?: EnquiryStatus): Promise<Enquiry[]> {
  await requireAdmin();

  const supabase = await createClient();
  let query = supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(500);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) console.error("GET ENQUIRIES ERROR:", error);
  return (data ?? []) as Enquiry[];
}

export async function updateEnquiry(
  id: string,
  patch: { status?: EnquiryStatus; admin_note?: string | null }
) {
  await requireAdmin();

  if (patch.status && !ENQUIRY_STATUSES.includes(patch.status)) {
    return { success: false, message: "Unknown status." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("enquiries")
    .update({
      ...patch,
      admin_note: patch.admin_note === undefined ? undefined : patch.admin_note?.trim().slice(0, 2000) || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { success: false, message: error.message };

  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { success: true, message: "Saved." };
}

export async function deleteEnquiry(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("enquiries").delete().eq("id", id);
  if (error) return { success: false, message: error.message };
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { success: true, message: "Deleted." };
}
