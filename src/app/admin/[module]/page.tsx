import { notFound } from "next/navigation";
import { ResourceManager } from "@/components/modules/resource-manager";
import { AnalyticsScreen } from "@/components/modules/analytics-screen";
import { AccountSettings } from "@/components/modules/account-settings";
import { moduleConfigs } from "@/lib/module-config";
import { TaxReadinessScreen } from "@/components/modules/tax-readiness-screen";

export default async function AdminModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module: slug } = await params;
  if (slug === "analytics") return <AnalyticsScreen />;
  if (slug === "settings") return <AccountSettings />;
  if (slug === "tax") return <TaxReadinessScreen currentYear={new Date().getFullYear()} />;
  const moduleConfig = moduleConfigs[slug];
  if (!moduleConfig) notFound();
  return <ResourceManager config={moduleConfig} />;
}
