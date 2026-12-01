import PageHeader from "@/components/ui/page-header";
import WorkersManager from "@/features/workers/workers-manager";
import { getWorkers } from "@/features/workers/admin-actions";

export default async function WorkersPage() {
  const workers = await getWorkers();
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.shyammanufacturers.com";

  return (
    <>
      <PageHeader title="Workers" description="Factory staff who log production and stock from the worker portal." />
      <WorkersManager workers={workers} portalUrl={`${site.replace(/\/$/, "")}/worker`} />
    </>
  );
}
