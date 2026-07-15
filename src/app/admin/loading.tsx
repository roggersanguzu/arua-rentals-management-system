import { PropertyLoader } from "@/components/shared/property-loader";
export default function AdminLoading() {
  return (
    <main className="route-state workspace-route-state">
      <PropertyLoader label="Preparing the management workspace" />
    </main>
  );
}
