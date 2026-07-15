import type { Metadata } from "next";
import { LiveAdminDashboard } from "@/components/dashboard/live-admin-dashboard";

export const metadata: Metadata = { title: "Admin dashboard | Arua Rental" };
export default function AdminDashboardPage() {
  return <LiveAdminDashboard />;
}
