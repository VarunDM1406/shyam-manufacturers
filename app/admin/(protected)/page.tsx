import Link from "next/link";
import { Boxes, Factory, IndianRupee, Inbox, PackageX, Truck } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/features/settings/actions/get-settings";
import { ENQUIRY_TYPES, type EnquiryType } from "@/features/enquiries/types";

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const day = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const settings = await getSettings();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [
    { count: newEnquiries },
    { data: latestEnquiries },
    { data: toDispatch, count: toDispatchCount },
    { data: monthOrders },
    { data: lowStock, count: lowStockCount },
    { data: materials },
    { data: production },
  ] = await Promise.all([
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase
      .from("enquiries")
      .select("id, type, name, business_name, product_name, size, quantity_cartons, created_at")
      .eq("status", "new")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("orders")
      .select("id, order_number, business_name, total, order_status, payment_status, created_at", { count: "exact" })
      .in("order_status", ["pending", "confirmed", "processing"])
      .order("created_at", { ascending: true })
      .limit(8),
    supabase
      .from("orders")
      .select("total, payment_status")
      .neq("order_status", "cancelled")
      .gte("created_at", monthStart.toISOString()),
    supabase
      .from("product_variants")
      .select("id, size, stock_quantity, product:products ( id, name )", { count: "exact" })
      .eq("is_active", true)
      // Unpriced sizes are "price on request", so stock isn't tracked for them yet.
      .gt("price", 0)
      .lte("stock_quantity", settings.low_stock_cartons)
      .order("stock_quantity")
      .limit(10),
    supabase
      .from("materials")
      .select("id, name, unit, current_stock, reorder_level")
      .eq("is_active", true),
    supabase
      .from("production_logs")
      .select("log_date, cups_produced, cartons_packed")
      .gte("log_date", monthStart.toLocaleDateString("en-CA")),
  ]);

  // PostgREST can't compare two columns, so filter the (short) list here.
  const materialsToReorder = (materials ?? []).filter(
    (m) => Number(m.current_stock) <= Number(m.reorder_level)
  );
  const todayDate = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const cupsToday = (production ?? [])
    .filter((p) => p.log_date === todayDate)
    .reduce((sum, p) => sum + p.cups_produced, 0);
  const cupsMonth = (production ?? []).reduce((sum, p) => sum + p.cups_produced, 0);

  const monthTotal = (monthOrders ?? []).reduce((sum, o) => sum + Number(o.total || 0), 0);
  const monthPaid = (monthOrders ?? [])
    .filter((o) => o.payment_status === "paid")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const stats = [
    { label: "New enquiries", value: newEnquiries ?? 0, href: "/admin/enquiries?status=new", icon: Inbox, tone: "bg-blue-50 text-blue-600", bar: "bg-blue-600" },
    { label: "Orders to dispatch", value: toDispatchCount ?? 0, href: "/admin/orders", icon: Truck, tone: "bg-violet-50 text-violet-600", bar: "bg-violet-600" },
    { label: "Orders this month", value: inr(monthTotal), sub: `${inr(monthPaid)} paid`, href: "/admin/orders", icon: IndianRupee, tone: "bg-emerald-50 text-emerald-600", bar: "bg-emerald-500" },
    { label: "Cups made today", value: cupsToday.toLocaleString("en-IN"), sub: `${cupsMonth.toLocaleString("en-IN")} this month`, href: "/admin/production", icon: Factory, tone: "bg-sky-50 text-sky-600", bar: "bg-sky-500" },
    { label: `Sizes at or below ${settings.low_stock_cartons} cartons`, value: lowStockCount ?? 0, href: "/admin/products", icon: PackageX, tone: "bg-amber-50 text-amber-600", bar: "bg-amber-500" },
    { label: "Raw materials to reorder", value: materialsToReorder.length, href: "/admin/materials", icon: Boxes, tone: "bg-rose-50 text-rose-600", bar: "bg-rose-500" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" description="What needs attention at the factory today." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group relative overflow-hidden rounded-2xl border bg-white p-6 transition-transform hover:-translate-y-0.5"
            >
              <span className={`absolute inset-x-0 top-0 h-1 ${stat.bar}`} aria-hidden="true" />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{stat.value}</p>
                  {stat.sub && <p className="mt-1 text-xs text-slate-500">{stat.sub}</p>}
                </div>
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}>
                  <Icon size={20} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="New enquiries" href="/admin/enquiries?status=new" empty="No new enquiries.">
          {latestEnquiries?.map((e) => (
            <li key={e.id} className="flex justify-between gap-4 px-6 py-3">
              <div>
                <p className="font-medium">{e.business_name || e.name}</p>
                <p className="text-neutral-500">
                  {ENQUIRY_TYPES[e.type as EnquiryType]}
                  {[e.product_name, e.size, e.quantity_cartons && `${e.quantity_cartons} cartons`]
                    .filter(Boolean)
                    .map((part) => ` · ${part}`)}
                </p>
              </div>
              <span className="whitespace-nowrap text-neutral-500">{day(e.created_at)}</span>
            </li>
          ))}
        </Panel>

        <Panel title="Orders to dispatch (oldest first)" href="/admin/orders" empty="Nothing waiting to be dispatched.">
          {toDispatch?.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/orders/${o.id}`} className="flex justify-between gap-4 px-6 py-3 hover:bg-neutral-50">
                <div>
                  <p className="font-medium">#{o.order_number}{o.business_name ? ` · ${o.business_name}` : ""}</p>
                  <p className="capitalize text-neutral-500">
                    {o.order_status} · payment {o.payment_status}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{inr(Number(o.total))}</p>
                  <p className="text-neutral-500">{day(o.created_at)}</p>
                </div>
              </Link>
            </li>
          ))}
        </Panel>

        <Panel title="Raw materials to reorder" href="/admin/materials" empty="All raw materials are above their reorder level.">
          {materialsToReorder.map((m) => (
            <li key={m.id} className="flex justify-between px-6 py-3">
              <span>{m.name}</span>
              <span className="font-semibold text-red-600">
                {Number(m.current_stock).toLocaleString("en-IN")} {m.unit}
                <span className="ml-1 font-normal text-neutral-500">
                  / reorder at {Number(m.reorder_level).toLocaleString("en-IN")}
                </span>
              </span>
            </li>
          ))}
        </Panel>

        <Panel title="Low stock" href="/admin/products" empty="All sizes are above the low-stock level.">
          {lowStock?.map((v) => {
            const product = Array.isArray(v.product) ? v.product[0] : v.product;
            return (
              <li key={v.id}>
                <Link href={`/admin/products/${product?.id}`} className="flex justify-between px-6 py-3 hover:bg-neutral-50">
                  <span>{product?.name} — {v.size}</span>
                  <span className={Number(v.stock_quantity) <= 0 ? "font-semibold text-red-600" : "text-amber-700"}>
                    {v.stock_quantity} cartons
                  </span>
                </Link>
              </li>
            );
          })}
        </Panel>
      </div>
    </div>
  );
}

function Panel({
  title,
  href,
  empty,
  children,
}: {
  title: string;
  href: string;
  empty: string;
  children: React.ReactNode;
}) {
  const hasItems = Array.isArray(children) ? children.length > 0 : Boolean(children);

  return (
    <section className="rounded-2xl border bg-white">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h2 className="flex items-center gap-2 font-semibold">
          <span className="h-2 w-2 rounded-full bg-blue-600" aria-hidden="true" />
          {title}
        </h2>
        <Link href={href} className="text-sm font-medium text-blue-600 hover:text-blue-800">View all →</Link>
      </div>
      {hasItems ? <ul className="divide-y text-sm">{children}</ul> : <p className="p-6 text-sm text-neutral-500">{empty}</p>}
    </section>
  );
}
