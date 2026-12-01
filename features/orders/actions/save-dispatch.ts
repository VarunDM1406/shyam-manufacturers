"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/admin/actions/get-admin-user";
import { createClient } from "@/lib/supabase/server";

export type DispatchInput = {
  transporter: string;
  vehicle_number: string;
  lr_number: string;
  dispatched_on: string;
  dispatch_note: string;
};

const clean = (value: string, max: number) => value.trim().slice(0, max) || null;

export async function saveDispatch(orderId: string, input: DispatchInput, markShipped: boolean) {
  await requireAdmin();

  if (input.dispatched_on && !/^\d{4}-\d{2}-\d{2}$/.test(input.dispatched_on)) {
    return { success: false, message: "Pick a valid dispatch date." };
  }
  if (markShipped && !input.dispatched_on) {
    return { success: false, message: "Add the dispatch date before marking it shipped." };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("orders")
    .update({
      transporter: clean(input.transporter, 120),
      vehicle_number: clean(input.vehicle_number, 20)?.toUpperCase() ?? null,
      lr_number: clean(input.lr_number, 60),
      dispatched_on: input.dispatched_on || null,
      dispatch_note: clean(input.dispatch_note, 500),
      ...(markShipped ? { order_status: "shipped" } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  if (error) return { success: false, message: error.message };

  if (markShipped) {
    // Takes the cartons out of finished stock — only ever once per order.
    const { error: stockError } = await supabase.rpc("deduct_order_stock", { p_order_id: orderId });
    if (stockError) return { success: false, message: `Saved, but stock wasn't updated: ${stockError.message}` };
  }

  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");

  return {
    success: true,
    message: markShipped ? "Marked as shipped and cartons taken out of stock." : "Dispatch details saved.",
  };
}
