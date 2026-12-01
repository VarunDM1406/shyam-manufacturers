export const ENQUIRY_TYPES = {
  bulk_quote: "Bulk order quote",
  custom_print: "Custom printed cups",
  contact: "General question",
} as const;

export type EnquiryType = keyof typeof ENQUIRY_TYPES;

export const ENQUIRY_STATUSES = ["new", "quoted", "won", "lost"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface Enquiry {
  id: string;
  type: EnquiryType;
  name: string;
  phone: string;
  email: string | null;
  business_name: string | null;
  city: string | null;
  product_name: string | null;
  size: string | null;
  quantity_cartons: number | null;
  message: string | null;
  status: EnquiryStatus;
  admin_note: string | null;
  created_at: string;
}
