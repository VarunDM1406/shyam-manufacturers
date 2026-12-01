"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteVariant,
  saveVariant,
  type VariantInput,
} from "../actions/variants";

type Variant = VariantInput & { id: string };

const empty = (order: number, sku: string): VariantInput => ({
  size: "",
  sku,
  price: 0,
  cups_per_carton: null,
  stock_quantity: 0,
  display_order: order,
  is_active: true,
});

const input = "w-full rounded-lg border px-3 py-2 text-sm";

export default function VariantManager({
  productId,
  productSku,
  variants,
}: {
  productId: string;
  productSku: string;
  variants: Variant[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState<VariantInput[]>(variants);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function update(index: number, patch: Partial<VariantInput>) {
    setRows((current) =>
      current.map((row, i) => (i === index ? { ...row, ...patch } : row))
    );
  }

  function save(index: number) {
    startTransition(async () => {
      const result = await saveVariant(productId, rows[index]);
      setMessage(result.message);
      if (result.success) router.refresh();
    });
  }

  function remove(index: number) {
    const row = rows[index];
    if (!row.id) {
      setRows((current) => current.filter((_, i) => i !== index));
      return;
    }
    if (!confirm(`Remove the ${row.size} size?`)) return;
    startTransition(async () => {
      const result = await deleteVariant(productId, row.id!);
      setMessage(result.message);
      if (result.success) {
        setRows((current) => current.filter((_, i) => i !== index));
        router.refresh();
      }
    });
  }

  return (
    <div className="mt-6 rounded-xl border bg-white p-6">
      <h2 className="text-lg font-semibold">Sizes, cartons & stock</h2>
      <p className="mb-6 text-sm text-gray-500">
        Each size is sold by the carton. Leave the price at 0 to show
        &ldquo;Price on request&rdquo;. The shop shows the cheapest size as the
        &ldquo;from&rdquo; price.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2 pr-3 font-medium">Size</th>
              <th className="py-2 pr-3 font-medium">SKU</th>
              <th className="py-2 pr-3 font-medium">Price / carton (₹)</th>
              <th className="py-2 pr-3 font-medium">Cups / carton</th>
              <th className="py-2 pr-3 font-medium">Stock (cartons)</th>
              <th className="py-2 pr-3 font-medium">Order</th>
              <th className="py-2 pr-3 font-medium">Active</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id ?? `new-${index}`} className="border-b last:border-0">
                <td className="py-2 pr-3">
                  <input className={input} value={row.size} placeholder="150 ml"
                    onChange={(e) => update(index, { size: e.target.value })} />
                </td>
                <td className="py-2 pr-3">
                  <input className={input} value={row.sku}
                    onChange={(e) => update(index, { sku: e.target.value })} />
                </td>
                <td className="py-2 pr-3">
                  <input className={input} type="number" min={0} step="0.01" value={row.price}
                    onChange={(e) => update(index, { price: Number(e.target.value) })} />
                </td>
                <td className="py-2 pr-3">
                  <input className={input} type="number" min={1} value={row.cups_per_carton ?? ""}
                    placeholder="e.g. 1000"
                    onChange={(e) =>
                      update(index, {
                        cups_per_carton: e.target.value === "" ? null : Number(e.target.value),
                      })
                    } />
                </td>
                <td className="py-2 pr-3">
                  <input className={input} type="number" min={0} value={row.stock_quantity}
                    onChange={(e) => update(index, { stock_quantity: Number(e.target.value) })} />
                </td>
                <td className="py-2 pr-3">
                  <input className={`${input} w-16`} type="number" value={row.display_order}
                    onChange={(e) => update(index, { display_order: Number(e.target.value) })} />
                </td>
                <td className="py-2 pr-3">
                  <input type="checkbox" checked={row.is_active}
                    onChange={(e) => update(index, { is_active: e.target.checked })} />
                </td>
                <td className="whitespace-nowrap py-2 text-right">
                  <button type="button" disabled={pending} onClick={() => save(index)}
                    className="rounded-lg bg-black px-3 py-2 text-xs font-medium text-white disabled:opacity-50">
                    Save
                  </button>
                  <button type="button" disabled={pending} onClick={() => remove(index)}
                    className="ml-2 rounded-lg border px-3 py-2 text-xs font-medium text-red-600 disabled:opacity-50">
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <button type="button"
          onClick={() => setRows((current) => [...current, empty(current.length + 1, `${productSku}-`)])}
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50">
          + Add size
        </button>
        {message && <p className="text-sm text-gray-600">{message}</p>}
      </div>
    </div>
  );
}
