"use client";

import { usePathname } from "next/navigation";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/icons/social";

export default function WhatsAppButton() {
  const pathname = usePathname();
  const url = getWhatsAppUrl(
    "Hi! I'd like to know more about your paper cups."
  );

  // Customers only — it covers buttons in the admin.
  if (!url || pathname.startsWith("/admin") || pathname.startsWith("/worker")) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
