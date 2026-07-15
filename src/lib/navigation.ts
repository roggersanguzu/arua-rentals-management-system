import type { IconName } from "@/components/ui/icon";

export type NavItem = { label: string; href: string; icon: IconName };

export const adminNavigation: NavItem[] = [
  { label: "Overview", href: "/admin/dashboard", icon: "home" },
  { label: "Properties", href: "/admin/properties", icon: "building" },
  { label: "Units", href: "/admin/units", icon: "key" },
  { label: "Marketplace", href: "/admin/bookings", icon: "search" },
  { label: "Availability", href: "/admin/availability-blocks", icon: "chart" },
  { label: "Tenants", href: "/admin/tenants", icon: "users" },
  { label: "Leases", href: "/admin/leases", icon: "document" },
  { label: "Payments", href: "/admin/payments", icon: "payment" },
  { label: "Maintenance", href: "/admin/maintenance", icon: "maintenance" },
  { label: "Renovations", href: "/admin/renovations", icon: "maintenance" },
  { label: "Notifications", href: "/admin/notifications", icon: "bell" },
  { label: "Reports", href: "/admin/reports", icon: "chart" },
  { label: "Tax readiness", href: "/admin/tax", icon: "receipt" },
  { label: "Platform revenue", href: "/admin/platform-revenue", icon: "payment" },
  { label: "Users", href: "/admin/users", icon: "shield" },
];

export const tenantNavigation: NavItem[] = [
  { label: "Overview", href: "/tenant/dashboard", icon: "home" },
  { label: "My lease", href: "/tenant/leases", icon: "document" },
  { label: "Payments", href: "/tenant/payments", icon: "payment" },
  { label: "Receipts", href: "/tenant/receipts", icon: "receipt" },
  { label: "Maintenance", href: "/tenant/maintenance", icon: "maintenance" },
  { label: "Lost items", href: "/tenant/lost-items", icon: "search" },
  { label: "Notifications", href: "/tenant/notifications", icon: "bell" },
  { label: "Settings", href: "/tenant/settings", icon: "settings" },
];

export const adminModules: Record<string, { title: string; description: string; action: string; icon: IconName }> = {
  properties: { title: "Properties", description: "Manage the portfolio, locations, ownership and performance.", action: "Add property", icon: "building" },
  units: { title: "Rental units", description: "Track room numbers, occupancy, rent rates and availability.", action: "Add unit", icon: "key" },
  tenants: { title: "Tenants", description: "Maintain tenant profiles, contacts, assignments and account health.", action: "Add tenant", icon: "users" },
  leases: { title: "Lease agreements", description: "Monitor active contracts, renewals and upcoming expirations.", action: "Create lease", icon: "document" },
  payments: { title: "Payments", description: "Reconcile rent collections and monitor balances across the portfolio.", action: "Record payment", icon: "payment" },
  receipts: { title: "Receipts", description: "Issue, search and retrieve tamper-aware digital rent receipts.", action: "Generate receipt", icon: "receipt" },
  maintenance: { title: "Maintenance", description: "Coordinate work orders from report through verified completion.", action: "New work order", icon: "maintenance" },
  issues: { title: "Reported issues", description: "Triage property incidents, damage and lost item reports.", action: "Log issue", icon: "bell" },
  notifications: { title: "Notifications", description: "Manage reminders, alerts and delivery status across channels.", action: "Send notice", icon: "bell" },
  documents: { title: "Documents", description: "Organize legal, tenant and property documents with clear access.", action: "Upload document", icon: "document" },
  reports: { title: "Reports", description: "Review financial and occupancy reporting for better decisions.", action: "Create report", icon: "chart" },
  analytics: { title: "Predictive analytics", description: "Anticipate vacancies, expirations and collection trends.", action: "Export insight", icon: "chart" },
  "audit-logs": { title: "Audit log", description: "Inspect important account and business events end to end.", action: "Export log", icon: "shield" },
  settings: { title: "Workspace settings", description: "Configure organization preferences, policies and integrations.", action: "Save changes", icon: "settings" },
};

export const tenantModules: Record<string, { title: string; description: string; action: string; icon: IconName }> = {
  payments: { title: "My payments", description: "See your payment history and outstanding rent balance.", action: "Make payment", icon: "payment" },
  receipts: { title: "My receipts", description: "Find and download receipts for completed payments.", action: "Download statement", icon: "receipt" },
  maintenance: { title: "Maintenance requests", description: "Report an issue and follow its progress to completion.", action: "New request", icon: "maintenance" },
  "lost-items": { title: "Lost items", description: "Report a lost item or review matching discoveries.", action: "Report item", icon: "search" },
  notifications: { title: "Notifications", description: "Stay informed about rent, requests and your tenancy.", action: "Mark all read", icon: "bell" },
  profile: { title: "My profile", description: "Keep your personal details and emergency contacts current.", action: "Save profile", icon: "users" },
  settings: { title: "Account settings", description: "Control security, communication and appearance preferences.", action: "Save changes", icon: "settings" },
};
