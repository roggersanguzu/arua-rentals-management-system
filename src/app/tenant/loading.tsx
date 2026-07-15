import { PropertyLoader } from "@/components/shared/property-loader";
export default function TenantLoading() {
  return (
    <main className="route-state workspace-route-state">
      <PropertyLoader label="Preparing your resident workspace" />
    </main>
  );
}
