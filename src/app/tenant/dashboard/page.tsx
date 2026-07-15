import type { Metadata } from "next";
import { LiveTenantDashboard } from "@/components/dashboard/live-tenant-dashboard";

export const metadata: Metadata = { title: "Tenant dashboard | Arua Rental" };
export default function TenantDashboardPage() {
  return <LiveTenantDashboard />;
}
