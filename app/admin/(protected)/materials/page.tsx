import PageHeader from "@/components/ui/page-header";
import MaterialsManager from "@/features/materials/materials-manager";
import { getMaterialsData } from "@/features/materials/actions";

export default async function MaterialsPage() {
  const { materials, movements } = await getMaterialsData();

  return (
    <>
      <PageHeader
        title="Raw materials"
        description="Paperboard, bottom reel, cartons and other stock. Red means it's time to reorder."
      />
      <MaterialsManager materials={materials} movements={movements} />
    </>
  );
}
