import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import AdminGuard from "@/features/admin/components/admin-guard";
import { getOrder } from "@/features/orders/actions/get-order";
import { getSettings } from "@/features/settings/actions/get-settings";
import PrintButton from "./print-button";

export const metadata: Metadata = {
  title: "Tax Invoice",
  robots: { index: false, follow: false },
};

const inr = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const sameState = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

type Props = { params: Promise<{ id: string }> };

async function Invoice({ id }: { id: string }) {
  const [order, settings] = await Promise.all([getOrder(id), getSettings()]);
  if (!order) notFound();

  const items = order.order_items ?? [];
  const address = order.shipping_address;
  const taxable = Math.max(0, order.subtotal - order.discount);
  const ratePercent = taxable > 0 ? Math.round((order.tax / taxable) * 10000) / 100 : 0;
  // Same state as the factory → CGST + SGST; otherwise IGST.
  const intraState = !address?.state || sameState(address.state, settings.store_state);
  const buyer = order.business_name || order.customer_name || address?.full_name || "Customer";

  return (
    <main className="mx-auto max-w-[820px] bg-white p-8 text-[13px] text-black print:p-0">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href={`/admin/orders/${order.id}`} className="text-sm underline">
          ← Back to order
        </Link>
        <PrintButton />
      </div>

      <header className="flex justify-between border-b-2 border-black pb-4">
        <div>
          <h1 className="text-xl font-bold">{settings.store_name}</h1>
          {settings.store_address && <p>{settings.store_address}</p>}
          {settings.store_phone && <p>Phone: {settings.store_phone}</p>}
          {settings.store_email && <p>Email: {settings.store_email}</p>}
          <p>
            GSTIN: <strong>{settings.gstin || "— set in Admin → Settings —"}</strong>
          </p>
          <p>State: {settings.store_state}</p>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-bold uppercase">Tax Invoice</h2>
          <p>Invoice no: <strong>{order.order_number}</strong></p>
          <p>Date: {new Date(order.created_at).toLocaleDateString("en-IN")}</p>
          <p>Payment: {order.payment_status}</p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-6 border-b py-4">
        <div>
          <p className="text-xs font-semibold uppercase text-neutral-500">Bill to</p>
          <p className="font-semibold">{buyer}</p>
          {order.business_name && order.customer_name && <p>Attn: {order.customer_name}</p>}
          {address && (
            <p>
              {address.address_line_1}, {address.city}, {address.state} – {address.postal_code}
            </p>
          )}
          {(order.customer_phone || address?.phone) && <p>Phone: {order.customer_phone || address?.phone}</p>}
          <p>GSTIN: {order.gstin || "Unregistered"}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-neutral-500">Place of supply</p>
          <p>{address?.state || settings.store_state}</p>
          {(order.transporter || order.vehicle_number || order.lr_number) && (
            <>
              <p className="mt-3 text-xs font-semibold uppercase text-neutral-500">Transport</p>
              {order.transporter && <p>{order.transporter}</p>}
              {order.vehicle_number && <p>Vehicle: {order.vehicle_number}</p>}
              {order.lr_number && <p>LR no: {order.lr_number}</p>}
              {order.dispatched_on && <p>Dispatched: {new Date(order.dispatched_on).toLocaleDateString("en-IN")}</p>}
            </>
          )}
        </div>
      </section>

      <table className="mt-4 w-full border-collapse">
        <thead>
          <tr className="border-y border-black text-left">
            <th className="py-2 pr-2">#</th>
            <th className="py-2 pr-2">Description</th>
            <th className="py-2 pr-2">HSN</th>
            <th className="py-2 pr-2 text-right">Cartons</th>
            <th className="py-2 pr-2 text-right">Rate / carton</th>
            <th className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.id} className="border-b align-top">
              <td className="py-2 pr-2">{index + 1}</td>
              <td className="py-2 pr-2">
                {item.product_name} paper cup{item.size ? ` — ${item.size}` : ""}
                {item.cups_per_carton ? (
                  <span className="block text-xs text-neutral-500">
                    {item.cups_per_carton.toLocaleString("en-IN")} cups per carton ·{" "}
                    {(item.cups_per_carton * item.quantity).toLocaleString("en-IN")} cups
                  </span>
                ) : null}
              </td>
              <td className="py-2 pr-2">{settings.hsn_code}</td>
              <td className="py-2 pr-2 text-right">{item.quantity}</td>
              <td className="py-2 pr-2 text-right">{inr(Number(item.unit_price))}</td>
              <td className="py-2 text-right">{inr(Number(item.total_price))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="ml-auto mt-4 w-72 space-y-1">
        <Row label="Subtotal" value={inr(order.subtotal)} />
        {order.discount > 0 && <Row label="Discount" value={`− ${inr(order.discount)}`} />}
        <Row label="Taxable value" value={inr(taxable)} />
        {order.tax > 0 &&
          (intraState ? (
            <>
              <Row label={`CGST @ ${ratePercent / 2}%`} value={inr(order.tax / 2)} />
              <Row label={`SGST @ ${ratePercent / 2}%`} value={inr(order.tax / 2)} />
            </>
          ) : (
            <Row label={`IGST @ ${ratePercent}%`} value={inr(order.tax)} />
          ))}
        {order.shipping_charge > 0 && <Row label="Freight" value={inr(order.shipping_charge)} />}
        <div className="flex justify-between border-t-2 border-black pt-2 text-base font-bold">
          <span>Total</span>
          <span>{inr(order.total)}</span>
        </div>
      </section>

      <footer className="mt-16 flex justify-between text-xs text-neutral-600">
        <p>This is a computer-generated invoice.</p>
        <p className="text-right">
          For {settings.store_name}
          <br />
          <br />
          Authorised signatory
        </p>
      </footer>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

export default async function InvoicePage({ params }: Props) {
  const { id } = await params;

  return (
    <AdminGuard>
      <Invoice id={id} />
    </AdminGuard>
  );
}
