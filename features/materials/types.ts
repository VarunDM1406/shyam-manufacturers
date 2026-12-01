export const MATERIAL_CATEGORIES = {
  paperboard: "Paperboard",
  bottom_reel: "Bottom reel",
  pe_film: "PE film",
  carton: "Cartons / packing",
  ink: "Ink",
  other: "Other",
} as const;
export type MaterialCategory = keyof typeof MATERIAL_CATEGORIES;

export const MATERIAL_UNITS = ["kg", "rolls", "pcs", "litres", "sheets"] as const;
export type MaterialUnit = (typeof MATERIAL_UNITS)[number];

export type MovementType = "in" | "out" | "adjust";

export interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  unit: MaterialUnit;
  gsm: number | null;
  current_stock: number;
  reorder_level: number;
  notes: string | null;
  is_active: boolean;
}

export interface MaterialMovement {
  id: string;
  material_id: string;
  type: MovementType;
  quantity: number;
  supplier: string | null;
  rate: number | null;
  note: string | null;
  movement_date: string;
  created_at: string;
  material?: { name: string; unit: string } | null;
  worker?: { name: string } | null;
}
