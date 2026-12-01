import Link from "next/link";
import PageHeader from "@/components/ui/page-header";
import EnquiryRow from "@/features/enquiries/components/enquiry-row";
import { getEnquiries } from "@/features/enquiries/actions/admin-enquiries";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/features/enquiries/types";

type Props = { searchParams: Promise<{ status?: string }> };

export default async function EnquiriesPage({ searchParams }: Props) {
  const { status: raw } = await searchParams;
  const status = ENQUIRY_STATUSES.includes(raw as EnquiryStatus) ? (raw as EnquiryStatus) : undefined;
  const enquiries = await getEnquiries(status);

  const tabs = [{ label: "All", href: "/admin/enquiries", active: !status }].concat(
    ENQUIRY_STATUSES.map((s) => ({ label: s[0].toUpperCase() + s.slice(1), href: `/admin/enquiries?status=${s}`, active: s === status }))
  );

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Bulk quotes, custom print requests and messages from the website."
      />

      <div className="mb-4 flex gap-2">
        {tabs.map((tab) => (
          <Link key={tab.href} href={tab.href}
            className={`rounded-full border px-4 py-1.5 text-sm ${tab.active ? "border-black bg-black text-white" : "bg-white hover:bg-neutral-50"}`}>
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-sm">
          <thead className="border-b bg-neutral-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Request</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((enquiry) => (
              <EnquiryRow key={enquiry.id} enquiry={enquiry} />
            ))}
          </tbody>
        </table>

        {enquiries.length === 0 && (
          <p className="p-8 text-center text-neutral-500">No enquiries here yet.</p>
        )}
      </div>
    </>
  );
}
