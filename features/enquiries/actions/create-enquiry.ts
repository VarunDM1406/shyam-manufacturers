"use server";

import { createClient } from "@/lib/supabase/server";
import { checkSpam, TOO_MANY_ATTEMPTS } from "@/lib/spam-guard";
import { isValidEmail, normalizeIndianPhone } from "@/lib/validation";
import { ENQUIRY_TYPES, type EnquiryType } from "../types";

const text = (formData: FormData, key: string, max: number) =>
  String(formData.get(key) ?? "").trim().slice(0, max) || null;

export async function createEnquiry(formData: FormData) {
  const spam = await checkSpam(formData, {
    action: "enquiry",
    limit: 8,
    windowMs: 60 * 60 * 1000,
    minFillMs: 2500,
  });

  if (spam.blocked) {
    return spam.reason === "bot"
      ? { success: true, message: "Thanks! We'll be in touch shortly." }
      : { success: false, message: TOO_MANY_ATTEMPTS };
  }

  const typeRaw = String(formData.get("type") ?? "contact");
  const type: EnquiryType = typeRaw in ENQUIRY_TYPES ? (typeRaw as EnquiryType) : "contact";
  const name = text(formData, "name", 100);
  const phone = normalizeIndianPhone(String(formData.get("phone") ?? ""));
  const email = text(formData, "email", 254);
  const cartonsRaw = String(formData.get("quantity_cartons") ?? "").trim();
  const cartons = cartonsRaw ? Math.floor(Number(cartonsRaw)) : null;

  if (!name || name.length < 2) return { success: false, message: "Please enter your name." };
  if (!phone) return { success: false, message: "Please enter a valid 10-digit mobile number." };
  if (email && !isValidEmail(email)) return { success: false, message: "Please enter a valid email, or leave it blank." };
  if (cartons !== null && (!Number.isFinite(cartons) || cartons < 1 || cartons > 1_000_000))
    return { success: false, message: "Please enter the number of cartons as a whole number." };

  const supabase = await createClient();

  const { error } = await supabase.from("enquiries").insert({
    type,
    name,
    phone,
    email,
    business_name: text(formData, "business_name", 150),
    city: text(formData, "city", 100),
    product_name: text(formData, "product_name", 150),
    size: text(formData, "size", 40),
    quantity_cartons: cartons,
    message: text(formData, "message", 2000),
  });

  if (error) {
    console.error("CREATE ENQUIRY ERROR:", error);
    return { success: false, message: "We couldn't send that just now. Please try WhatsApp or call us." };
  }

  return { success: true, message: "Thanks! We've received your enquiry and will reply within one business day." };
}
