"use server";

import { createClient } from "@/lib/supabase/server";
import { registerSchema } from "../schemas/auth.schema";
import { checkSpam, TOO_MANY_ATTEMPTS } from "@/lib/spam-guard";

export async function register(formData: FormData) {
  const spam = await checkSpam(formData, {
    action: "register",
    limit: 5,
    windowMs: 60 * 60 * 1000,
    minFillMs: 2500,
  });

  if (spam.blocked) {
    // Bots get a convincing fake success so they can't tell they were caught.
    return spam.reason === "bot"
      ? {
          success: true,
          message:
            "Account created successfully. Check your email if confirmation is enabled.",
        }
      : { success: false, message: TOO_MANY_ATTEMPTS };
  }

  const parsed = registerSchema.safeParse({
    firstName: String(formData.get("firstName") || ""),
    lastName: String(formData.get("lastName") || ""),
    email: String(formData.get("email") || ""),
    password: String(formData.get("password") || ""),
    confirmPassword: String(formData.get("confirmPassword") || ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid input.",
    };
  }

  const { firstName, lastName, email, password } = parsed.data;

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
      },
    },
  });

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: true,
    message: "Account created successfully. Check your email if confirmation is enabled.",
  };
}