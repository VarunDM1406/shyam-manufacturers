"use server";

import { createClient } from "@/lib/supabase/server";
import { calculateShipping } from "@/lib/shipping";
import { calculateGst, isValidGstin, normalizeIndianPhone, validateAddress } from "@/lib/validation";
import { validateCoupon } from "@/features/coupons/actions/validate-coupon";
import { getSettings } from "@/features/settings/actions/get-settings";

// Everything price- or identity-related is derived on the server. The
// client only says *what* is wanted (which product/variant, how many) —
// never what it costs or who is ordering.
type CreateOrderInput = {
  address: {
    full_name: string;
    phone: string;
    address_line_1: string;
    address_line_2?: string;
    landmark?: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };

  items: {
    product_id: string;
    product_variant_id?: string | null;
    size?: string | null;
    color?: string | null;
    quantity: number;
  }[];

  payment_method: string;
  business_name?: string;
  gstin?: string;
  coupon_code?: string;
  customer_note?: string;
};

type OrderLine = {
  name: string;
  size: string | null;
  color: string | null;
  quantity: number;
  unitPrice: number;
};

type CreateOrderResult =
  | { success: false; message: string }
  | {
      success: true;
      orderId: string;
      orderNumber: string;
      subtotal: number;
      shippingCharge: number;
      discount: number;
      tax: number;
      total: number;
      lines: OrderLine[];
    };

const MAX_LINES = 50;
// Cartons per line. Generous for bulk buyers, but stops absurd values.
const MAX_QUANTITY = 100_000;

function fail(message: string): CreateOrderResult {
  return { success: false, message };
}

export async function createOrder(
  input: CreateOrderInput
): Promise<CreateOrderResult> {
  const supabase = await createClient();

  // 1. Who is ordering — from the session, never from the request body.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("Please sign in to place your order.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!profile || profile.is_active === false) {
    return fail("We couldn't find an active account for you.");
  }

  const profileId: string = profile.id;

  // 2. Delivery details
  const addressError = validateAddress({
    fullName: input.address?.full_name ?? "",
    phone: input.address?.phone ?? "",
    addressLine1: input.address?.address_line_1 ?? "",
    city: input.address?.city ?? "",
    state: input.address?.state ?? "",
    postalCode: input.address?.postal_code ?? "",
  });

  if (addressError) {
    return fail(addressError);
  }

  const businessName = input.business_name?.trim().slice(0, 150) || null;
  const gstin = input.gstin?.trim().toUpperCase() || null;

  if (gstin && !isValidGstin(gstin)) {
    return fail("That GSTIN doesn't look right. It should be 15 characters, like 03ABCDE1234F1Z5.");
  }

  // 3. Cart shape
  const requested = Array.isArray(input.items) ? input.items : [];

  if (requested.length === 0) {
    return fail("Your bag is empty.");
  }

  if (requested.length > MAX_LINES) {
    return fail("Too many items in one order. Please split it up.");
  }

  for (const item of requested) {
    if (
      !item ||
      typeof item.product_id !== "string" ||
      item.product_id.length === 0 ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_QUANTITY
    ) {
      return fail(
        `Each item must be between 1 and ${MAX_QUANTITY.toLocaleString("en-IN")} cartons.`
      );
    }
  }

  // 4. Re-price every line from the database
  const productIds = [...new Set(requested.map((item) => item.product_id))];
  const variantIds = [
    ...new Set(
      requested
        .map((item) => item.product_variant_id)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name, sku, price, is_active, min_order_cartons")
    .in("id", productIds);

  if (productsError) {
    throw new Error("Couldn't verify the items in your bag. Please try again.");
  }

  const { data: variants, error: variantsError } = variantIds.length
    ? await supabase
        .from("product_variants")
        .select("id, product_id, sku, size, price, is_active, cups_per_carton")
        .in("id", variantIds)
    : { data: [], error: null };

  if (variantsError) {
    throw new Error("Couldn't verify the items in your bag. Please try again.");
  }

  const productById = new Map((products ?? []).map((p) => [p.id, p]));
  const variantById = new Map((variants ?? []).map((v) => [v.id, v]));

  const lines: (OrderLine & {
    product_variant_id: string | null;
    sku: string;
    cups_per_carton: number | null;
  })[] = [];

  for (const item of requested) {
    const product = productById.get(item.product_id);

    if (!product || product.is_active === false) {
      return fail(
        "An item in your bag is no longer available. Please review your bag."
      );
    }

    const variant = item.product_variant_id
      ? variantById.get(item.product_variant_id)
      : null;

    if (
      item.product_variant_id &&
      (!variant ||
        variant.product_id !== product.id ||
        variant.is_active === false)
    ) {
      return fail(
        "An option you selected is no longer available. Please review your bag."
      );
    }

    const unitPrice = Number(variant?.price ?? product.price);

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return fail(
        `${product.name} doesn't have a price yet. Please ask us for a quote on WhatsApp.`
      );
    }

    lines.push({
      name: product.name,
      sku: variant?.sku || product.sku || product.id,
      product_variant_id: variant?.id ?? null,
      size: variant?.size ?? (item.size?.trim().slice(0, 40) || null),
      color: null,
      cups_per_carton: variant?.cups_per_carton ?? null,
      quantity: item.quantity,
      unitPrice,
    });
  }

  // Minimum order is per design, across all its sizes.
  for (const product of products ?? []) {
    const minimum = Number(product.min_order_cartons ?? 1);
    const ordered = requested
      .filter((item) => item.product_id === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (ordered < minimum) {
      return fail(
        `${product.name} has a minimum order of ${minimum} cartons. You have ${ordered}.`
      );
    }
  }

  const subtotal = lines.reduce(
    (sum, line) => sum + line.unitPrice * line.quantity,
    0
  );

  // 5. Coupon (validated against the server-computed subtotal)
  let discount = 0;
  let couponId: string | null = null;
  let couponCode: string | null = null;

  if (input.coupon_code) {
    const couponResult = await validateCoupon(
      input.coupon_code,
      subtotal,
      profileId
    );

    if (!couponResult.success) {
      return fail(couponResult.message);
    }

    discount = couponResult.discountAmount;
    couponId = couponResult.coupon.id;
    couponCode = couponResult.coupon.code;
  }

  const settings = await getSettings();

  const shipping_charge = calculateShipping(
    subtotal,
    settings.shipping_charge,
    settings.free_shipping_above
  );
  const tax = calculateGst(subtotal - discount, settings.tax_percent);

  const total = subtotal - discount + shipping_charge + tax;

  // 6. Shipping address
  const { data: address, error: addressInsertError } = await supabase
    .from("addresses")
    .insert({
      profile_id: profileId,
      full_name: input.address.full_name.trim(),
      phone: normalizeIndianPhone(input.address.phone),
      address_line_1: input.address.address_line_1.trim(),
      address_line_2: input.address.address_line_2?.trim() || null,
      landmark: input.address.landmark?.trim() || null,
      city: input.address.city.trim(),
      state: input.address.state.trim(),
      country: "India",
      postal_code: input.address.postal_code.trim(),
      is_default: false,
    })
    .select("id")
    .single();

  if (addressInsertError || !address) {
    throw new Error(
      addressInsertError?.message || "Failed to create shipping address"
    );
  }

  // 7. Order
  const orderNumber = `SM-${Date.now()}`;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      profile_id: profileId,
      shipping_address_id: address.id,

      subtotal,
      discount,
      shipping_charge,
      tax,
      total,

      payment_method: "whatsapp",
      payment_status: "pending",
      order_status: "pending",

      coupon_id: couponId,
      coupon_code: couponCode,

      business_name: businessName,
      gstin,

      customer_note: input.customer_note?.trim().slice(0, 500) || null,
    })
    .select("id, order_number")
    .single();

  if (orderError || !order) {
    throw new Error(orderError?.message || "Failed to create order");
  }

  // 8. Order items
  const orderItems = lines.map((line) => ({
    order_id: order.id,
    product_variant_id: line.product_variant_id,
    product_name: line.name,
    product_sku: line.sku,
    size: line.size,
    color: line.color,
    unit_price: line.unitPrice,
    quantity: line.quantity,
    total_price: line.unitPrice * line.quantity,
    cups_per_carton: line.cups_per_carton,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemsError) {
    // Remove the incomplete order
    await supabase.from("orders").delete().eq("id", order.id);

    throw new Error(itemsError.message || "Failed to create order items");
  }

  // 9. Record coupon usage (best-effort — doesn't block order success)
  if (couponId) {
    await supabase.rpc("redeem_coupon", { p_coupon_id: couponId });
  }

  return {
    success: true,
    orderId: order.id,
    orderNumber: order.order_number,
    subtotal,
    shippingCharge: shipping_charge,
    discount,
    tax,
    total,
    lines: lines.map(({ name, size, color, quantity, unitPrice }) => ({
      name,
      size,
      color,
      quantity,
      unitPrice,
    })),
  };
}
