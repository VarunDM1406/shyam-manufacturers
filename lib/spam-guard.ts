import { headers } from "next/headers";

// Lightweight, dependency-free bot protection for public forms:
//  1. Honeypot — a hidden field real users never fill in.
//  2. Fill time — humans can't complete a form in under a second or two.
//  3. Rate limit — per IP, per action, sliding window.
//
// Note on (3): state lives in this server instance's memory, so on a
// serverless host it slows bursts rather than enforcing a hard global cap.
// Supabase Auth applies its own per-IP limits on top (sign-ups, emails).
// A CAPTCHA (e.g. Cloudflare Turnstile) is the next step if abuse appears.

export const HONEYPOT_FIELD = "contact_pref";
export const FORM_TIME_FIELD = "form_ts";

type Options = {
  action: string;
  limit: number;
  windowMs: number;
  minFillMs?: number;
};

export type SpamVerdict =
  | { blocked: false }
  | { blocked: true; reason: "bot" | "rate" };

const hits = new Map<string, number[]>();

async function clientIp(): Promise<string> {
  const h = await headers();

  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}

export async function checkSpam(
  formData: FormData,
  { action, limit, windowMs, minFillMs }: Options
): Promise<SpamVerdict> {
  if (String(formData.get(HONEYPOT_FIELD) ?? "").trim() !== "") {
    return { blocked: true, reason: "bot" };
  }

  // Only enforced when the field is present, so a visitor still running a
  // cached copy of the page from before this shipped isn't locked out.
  const startedAt = Number(formData.get(FORM_TIME_FIELD));

  if (minFillMs && Number.isFinite(startedAt) && startedAt > 0) {
    if (Date.now() - startedAt < minFillMs) {
      return { blocked: true, reason: "bot" };
    }
  }

  const key = `${action}:${await clientIp()}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

  if (recent.length >= limit) {
    hits.set(key, recent);
    return { blocked: true, reason: "rate" };
  }

  recent.push(now);
  hits.set(key, recent);

  // Keep the map from growing without bound.
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= windowMs)) hits.delete(k);
    }
  }

  return { blocked: false };
}

export const TOO_MANY_ATTEMPTS =
  "Too many attempts. Please wait a few minutes and try again.";
