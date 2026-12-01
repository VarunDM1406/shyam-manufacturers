"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteEnquiry, updateEnquiry } from "../actions/admin-enquiries";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES, type Enquiry, type EnquiryStatus } from "../types";

const statusColour: Record<EnquiryStatus, string> = {
  new: "bg-amber-100 text-amber-800",
  quoted: "bg-blue-100 text-blue-800",
  won: "bg-green-100 text-green-800",
  lost: "bg-neutral-200 text-neutral-600",
};

export default function EnquiryRow({ enquiry }: { enquiry: Enquiry }) {
  const [status, setStatus] = useState(enquiry.status);
  const [note, setNote] = useState(enquiry.admin_note ?? "");
  const [saved, setSaved] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function save(patch: { status?: EnquiryStatus; admin_note?: string }) {
    startTransition(async () => {
      const result = await updateEnquiry(enquiry.id, patch);
      setSaved(result.message);
      setTimeout(() => setSaved(""), 2000);
    });
  }

  const order = [enquiry.product_name, enquiry.size, enquiry.quantity_cartons && `${enquiry.quantity_cartons} cartons`]
    .filter(Boolean)
    .join(" · ");

  return (
    <tr className="border-b align-top last:border-0">
      <td className="px-4 py-4 whitespace-nowrap text-neutral-500">
        {new Date(enquiry.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
      </td>
      <td className="px-4 py-4">
        <p className="font-medium">{enquiry.name}</p>
        {enquiry.business_name && <p className="text-neutral-500">{enquiry.business_name}</p>}
        <a href={`tel:+91${enquiry.phone}`} className="text-blue-700 underline">+91 {enquiry.phone}</a>
        {" · "}
        <a href={`https://wa.me/91${enquiry.phone}`} target="_blank" rel="noopener noreferrer" className="text-green-700 underline">
          WhatsApp
        </a>
        {enquiry.city && <p className="text-neutral-500">{enquiry.city}</p>}
        {enquiry.email && <p className="text-neutral-500">{enquiry.email}</p>}
      </td>
      <td className="px-4 py-4">
        <p className="font-medium">{ENQUIRY_TYPES[enquiry.type]}</p>
        {order && <p className="text-neutral-600">{order}</p>}
        {enquiry.message && <p className="mt-1 max-w-md whitespace-pre-line text-neutral-500">{enquiry.message}</p>}
      </td>
      <td className="px-4 py-4">
        <select
          value={status}
          disabled={pending}
          onChange={(e) => {
            const next = e.target.value as EnquiryStatus;
            setStatus(next);
            save({ status: next });
          }}
          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusColour[status]}`}
        >
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </td>
      <td className="px-4 py-4">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => note !== (enquiry.admin_note ?? "") && save({ admin_note: note })}
          rows={2}
          placeholder="Quote sent, rate, follow-up date…"
          className="w-56 rounded-lg border px-3 py-2 text-xs"
        />
        {saved && <p className="text-xs text-green-700">{saved}</p>}
        <button type="button" disabled={pending} className="mt-2 block text-xs text-red-600 underline"
          onClick={() => {
            if (!confirm(`Delete the enquiry from ${enquiry.name}? This can't be undone.`)) return;
            startTransition(async () => {
              const result = await deleteEnquiry(enquiry.id);
              if (result.success) router.refresh();
              else setSaved(result.message);
            });
          }}>
          Delete (spam / test)
        </button>
      </td>
    </tr>
  );
}
