import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Cards and listings read the product row, so keep its price ("from" price =
// cheapest priced size) and stock (total cartons) in step with its sizes.
export async function syncProductFromVariants(
  supabase: Supabase,
  productId: string
) {
  const { data: variants } = await supabase
    .from("product_variants")
    .select("price, stock_quantity, is_active")
    .eq("product_id", productId);

  const active = (variants ?? []).filter((v) => v.is_active !== false);

  if (active.length === 0) return;

  const prices = active.map((v) => Number(v.price)).filter((p) => p > 0);

  await supabase
    .from("products")
    .update({
      price: prices.length ? Math.min(...prices) : 0,
      stock_quantity: active.reduce(
        (sum, v) => sum + Math.max(0, Number(v.stock_quantity) || 0),
        0
      ),
      updated_at: new Date().toISOString(),
    })
    .eq("id", productId);
}
