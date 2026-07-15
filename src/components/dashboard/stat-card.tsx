import { Icon, type IconName } from "@/components/ui/icon";
import Link from "next/link";

export function StatCard({
  label,
  value,
  detail,
  icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  detail: string;
  icon: IconName;
  tone?: "blue" | "green" | "purple" | "amber";
}) {
  const routes: Record<string, string> = {
    "Portfolio properties": "/admin/properties",
    "Occupied units": "/admin/units",
    "Rent collected": "/admin/payments",
    "Rent this month": "/admin/payments",
    "Open work orders": "/admin/maintenance",
    "Next rent due": "/tenant/payments",
    "Monthly rent": "/tenant/payments",
    "Lease remaining": "/tenant/leases",
    "Open requests": "/tenant/maintenance",
    "Unread alerts": "/tenant/notifications",
  };
  return (
    <Link href={routes[label] || "/admin/dashboard"} className="stat-card-link">
      <article className="stat-card">
        <div className={`stat-icon ${tone}`}>
          <Icon name={icon} />
        </div>
        <div className="stat-copy">
          <span>{label}</span>
          <strong>{value}</strong>
          <small>{detail}</small>
        </div>
        <div className={`mini-chart ${tone}`}>
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className="stat-open">
          <Icon name="arrow" />
        </span>
      </article>
    </Link>
  );
}
