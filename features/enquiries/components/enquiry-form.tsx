"use client";

import { useState, useTransition } from "react";

import BotTrap from "@/components/security/bot-trap";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { createEnquiry } from "../actions/create-enquiry";
import { ENQUIRY_TYPES, type EnquiryType } from "../types";

const field =
  "mt-2 w-full border border-[#dfe2d9] bg-white px-4 py-3 text-[14px] text-[#1f1f1f] outline-none focus:border-[#18231e]";
const label = "text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]";

export default function EnquiryForm({
  defaultType = "bulk_quote",
  defaultProduct = "",
  defaultSize = "",
}: {
  defaultType?: EnquiryType;
  defaultProduct?: string;
  defaultSize?: string;
}) {
  const [type, setType] = useState<EnquiryType>(defaultType);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const isOrder = type !== "contact";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    startTransition(async () => {
      const response = await createEnquiry(data);
      setResult({ ok: response.success, text: response.message });
      if (!response.success) return;

      // Offer WhatsApp as a button: opening it automatically after the save
      // counts as a popup and is blocked by many browsers (iPhone Safari).
      const lines = [
        `${ENQUIRY_TYPES[type]} — ${data.get("name")}`,
        `Phone: ${data.get("phone")}`,
        data.get("business_name") ? `Business: ${data.get("business_name")}` : "",
        data.get("city") ? `City: ${data.get("city")}` : "",
        data.get("product_name") ? `Design: ${data.get("product_name")}` : "",
        data.get("size") ? `Size: ${data.get("size")}` : "",
        data.get("quantity_cartons") ? `Cartons: ${data.get("quantity_cartons")}` : "",
        data.get("message") ? `\n${data.get("message")}` : "",
      ].filter(Boolean);
      setWhatsappUrl(getWhatsAppUrl(lines.join("\n")));
      form.reset();
      setType(defaultType);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="relative space-y-5">
      <div>
        <label className={label} htmlFor="enq-type">I&apos;m interested in</label>
        <select id="enq-type" name="type" value={type}
          onChange={(e) => setType(e.target.value as EnquiryType)} className={field}>
          {Object.entries(ENQUIRY_TYPES).map(([value, text]) => (
            <option key={value} value={value}>{text}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="enq-name">Your name</label>
          <input id="enq-name" name="name" required minLength={2} maxLength={100} className={field} />
        </div>
        <div>
          <label className={label} htmlFor="enq-phone">Mobile number</label>
          <input id="enq-phone" name="phone" required inputMode="tel" placeholder="98XXXXXXXX" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="enq-business">Business name (optional)</label>
          <input id="enq-business" name="business_name" maxLength={150} placeholder="Café, caterer, distributor…" className={field} />
        </div>
        <div>
          <label className={label} htmlFor="enq-city">City</label>
          <input id="enq-city" name="city" maxLength={100} className={field} />
        </div>
      </div>

      {isOrder && (
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className={label} htmlFor="enq-product">Design</label>
            <input id="enq-product" name="product_name" defaultValue={defaultProduct} maxLength={150}
              placeholder={type === "custom_print" ? "Your own logo" : "e.g. Teacafe"} className={field} />
          </div>
          <div>
            <label className={label} htmlFor="enq-size">Cup size</label>
            <select id="enq-size" name="size" defaultValue={defaultSize} className={field}>
              <option value="">Not sure</option>
              <option>150 ml</option>
              <option>200 ml</option>
              <option>250 ml</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="enq-cartons">Cartons needed</label>
            <input id="enq-cartons" name="quantity_cartons" type="number" min={1} className={field} />
          </div>
        </div>
      )}

      <div>
        <label className={label} htmlFor="enq-email">Email (optional)</label>
        <input id="enq-email" name="email" type="email" maxLength={254} className={field} />
      </div>

      <div>
        <label className={label} htmlFor="enq-message">
          {type === "custom_print" ? "Tell us about your design" : "Message"}
        </label>
        <textarea id="enq-message" name="message" rows={4} maxLength={2000}
          placeholder={type === "custom_print"
            ? "Logo colours, quantity per month, delivery timeline… You can send artwork on WhatsApp after this."
            : "Anything we should know"}
          className={field} />
      </div>

      <BotTrap />

      <button type="submit" disabled={pending}
        className="w-full bg-[#18231e] py-4 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#0f1a14] disabled:opacity-50">
        {pending ? "Sending…" : "Send enquiry"}
      </button>

      {result && (
        <p role="status" className={`text-[13px] ${result.ok ? "text-[#26744d]" : "text-[#b42318]"}`}>
          {result.text}
        </p>
      )}

      {result?.ok && whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full bg-[#25D366] py-4 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-white"
        >
          Also send it on WhatsApp for a faster reply
        </a>
      )}
    </form>
  );
}
