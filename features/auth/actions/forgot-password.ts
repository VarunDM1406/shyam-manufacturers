"use server";

import { createClient } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "../schemas/auth.schema";
import { checkSpam, TOO_MANY_ATTEMPTS } from "@/lib/spam-guard";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function forgotPassword(formData: FormData) {
  const spam = await checkSpam(formData, {
    action: "forgot-password",
    limit: 5,
    windowMs: 15 * 60 * 1000,
    minFillMs: 1500,
  });

  if (spam.blocked) {
    return spam.reason === "bot"
      ? {
          success: true,
          message:
            "If an account exists for that email, a reset link is on its way.",
        }
      : { success: false, message: TOO_MANY_ATTEMPTS };
  }

  const parsed = forgotPasswordSchema.safeParse({
    email: String(formData.get("email") || ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || "Invalid email.",
    };
  }

  const supabase = await createClient();

  // Always report success, even if the email isn't registered — this
  // avoids leaking which addresses have an account.
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/confirm?next=/reset-password`,
  });

  return {
    success: true,
    message:
      "If an account exists for that email, a reset link is on its way.",
  };
}