import Link from "next/link";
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
  ]);

  const monthTotal = (monthOrders ?? []).reduce((sum, o) => sum + Number(o.total || 0), 0);
  const monthPaid = (monthOrders ?? [])
    .filter((o) => o.payment_status === "paid")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const stats = [
    { label: "New enquiries", value: newEnquiries ?? 0, href: "/admin/enquiries?status=new" },
    { label: "Orders to dispatch", value: toDispatchCount ?? 0, href: "/admin/orders" },
    { label: `Sizes at or below ${settings.low_stock_cartons} cartons`, value: lowStockCount ?? 0, href: "/admin/products" },
    { label: "Orders this month", value: inr(monthTotal), sub: `${inr(monthPaid)} paid`, href: "/admin/orders" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" description="What needs attention at the factory today." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="rounded-2xl border bg-white p-6 hover:border-black">
            <p className="text-sm text-neutral-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold">{stat.value}</p>
            {stat.sub && <p className="mt-1 text-xs text-neutral-500">{stat.sub}</p>}
          </Link>
        ))}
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
        <h2 className="font-semibold">{title}</h2>
        <Link href={href} className="text-sm text-neutral-500 hover:text-black">View all →</Link>
      </div>
      {hasItems ? <ul className="divide-y text-sm">{children}</ul> : <p className="p-6 text-sm text-neutral-500">{empty}</p>}
    </section>
  );
}
