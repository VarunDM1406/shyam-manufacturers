import PageHeader from "@/components/ui/page-header";
import ProductionManager from "@/features/production/production-manager";
import { getProductionData } from "@/features/production/actions";

export default async function ProductionPage() {
  const data = await getProductionData();

  return (
    <>
      <PageHeader title="Production" description="Daily cups made per machine and size." />
      <ProductionManager {...data} />
    </>
  );
}
