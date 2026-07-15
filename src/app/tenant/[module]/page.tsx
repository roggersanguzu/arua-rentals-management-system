import { notFound } from "next/navigation";
import { ResourceManager } from "@/components/modules/resource-manager";
import { AccountSettings } from "@/components/modules/account-settings";
import { TenantProfile } from "@/components/modules/tenant-profile";
import { NotificationCenter } from "@/components/modules/notification-center";
import { moduleConfigs } from "@/lib/module-config";

export default async function TenantModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = await params;
  if(slug==="profile")return <TenantProfile/>;
  if(slug==="settings")return <AccountSettings/>;
  if(slug==="notifications")return <NotificationCenter/>;
  const map:Record<string,string>={leases:"leases",payments:"payments",receipts:"receipts",maintenance:"maintenance","lost-items":"issues",notifications:"notifications"};
  const moduleConfig = moduleConfigs[map[slug]];
  if (!moduleConfig) notFound();
  const readOnly=["leases","payments","receipts","notifications"].includes(slug);
  return <ResourceManager config={readOnly?{...moduleConfig,readOnly:true,action:""}:moduleConfig} tenantMode />;
}
