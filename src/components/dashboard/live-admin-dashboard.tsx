"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { StatCard } from "./stat-card";

type Dashboard = {
  viewer: { name: string };
  properties: number;
  units: number;
  occupied: number;
  vacant: number;
  occupancyRate: number;
  tenants: number;
  openMaintenance: number;
  unreadNotifications: number;
  monthlyRevenue: number;
  leaseExpiries: { days30: number; days60: number; days90: number };
  maintenanceByStatus: { _id: string; count: number }[];
  recentPayments: {
    _id: string;
    reference: string;
    amount: number;
    periodMonth: string;
    paidAt: string;
  }[];
};
type Analytics = { revenue: { key: string; label: string; total?: number }[] };
const money = (value: number) =>
  new Intl.NumberFormat("en-UG", {
    style: "currency",
    currency: "UGX",
    notation: value > 999999 ? "compact" : "standard",
    maximumFractionDigits: 0,
  }).format(value);

export function LiveAdminDashboard() {
  const [data, setData] = useState<Dashboard | null>(null),
    [analytics, setAnalytics] = useState<Analytics | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard", { cache: "no-store" }),
      fetch("/api/analytics", { cache: "no-store" }),
    ])
      .then(async ([dashboard, chart]) => {
        const dashboardResult = await dashboard.json(),
          chartResult = await chart.json();
        if (!dashboard.ok) throw new Error(dashboardResult.message);
        setData(dashboardResult.data);
        if (chart.ok) setAnalytics(chartResult.data);
      })
      .catch((caught) =>
        setError(
          caught instanceof Error ? caught.message : "Dashboard unavailable.",
        ),
      );
  }, []);
  if (error) return <div className="workspace-alert error">{error}</div>;
  if (!data)
    return (
      <div className="panel data-state">
        <span className="spinner dark" />
        Loading the live portfolio dashboard...
      </div>
    );
  const max = Math.max(
    1,
    ...(analytics?.revenue.map((row) => row.total || 0) || []),
  );
  return (
    <>
      <section className="page-heading module-heading dashboard-welcome admin-welcome">
        <div>
          <div className="eyebrow live-eyebrow">
            <i />
            Live portfolio workspace
          </div>
          <h1>Welcome back, {data.viewer.name}</h1>
          <p>
            Your authorized property records are summarized into clear
            operational signals.
          </p>
        </div>
        <div className="heading-actions dashboard-heading-actions">
          <Link href="/admin/notifications" className="button button-ghost">
            <Icon name="bell" />
            Notifications ({data.unreadNotifications})
          </Link>
          <Link href="/admin/properties" className="button">
            <Icon name="plus" />
            Add property
          </Link>
        </div>
      </section>
      <section className="stats-grid">
        <StatCard
          label="Portfolio properties"
          value={String(data.properties)}
          detail={`${data.units} rentable units`}
          icon="building"
        />
        <StatCard
          label="Occupied units"
          value={String(data.occupied)}
          detail={`${data.occupancyRate}% occupancy rate`}
          icon="key"
          tone="green"
        />
        <StatCard
          label="Rent this month"
          value={money(data.monthlyRevenue)}
          detail="Completed payments"
          icon="payment"
          tone="purple"
        />
        <StatCard
          label="Open work orders"
          value={String(data.openMaintenance)}
          detail="Pending through in progress"
          icon="maintenance"
          tone="amber"
        />
      </section>
      <section className="dashboard-grid">
        <article className="panel revenue-panel">
          <div className="panel-heading">
            <div>
              <h2>Revenue performance</h2>
              <p>Completed collections across 12 months</p>
            </div>
            <Link href="/admin/analytics">
              Full analytics <Icon name="arrow" />
            </Link>
          </div>
          <div className="revenue-summary">
            <div>
              <strong>{money(data.monthlyRevenue)}</strong>
              <span>Current calendar month</span>
            </div>
          </div>
          <div className="bar-chart live-bars">
            {analytics?.revenue.map((row) => (
              <div className="bar-group" key={row.key}>
                <div className="bars">
                  <b
                    style={{
                      height: `${Math.max(2, ((row.total || 0) / max) * 100)}%`,
                    }}
                  />
                </div>
                <span>{row.label}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel occupancy-panel">
          <div className="panel-heading">
            <div>
              <h2>Portfolio occupancy</h2>
              <p>{data.units} total rentable units</p>
            </div>
            <Link href="/admin/units">
              View units <Icon name="arrow" />
            </Link>
          </div>
          <div className="occupancy-visual">
            <div
              className="donut"
              style={{
                background: `conic-gradient(var(--emerald) 0 ${data.occupancyRate}%,var(--sky) ${data.occupancyRate}% 100%)`,
              }}
            >
              <div>
                <strong>{data.occupancyRate}%</strong>
                <span>Occupied</span>
              </div>
            </div>
            <div className="occupancy-list">
              <div>
                <i className="occupied" />
                <span>Occupied</span>
                <strong>{data.occupied}</strong>
              </div>
              <div>
                <i className="vacant" />
                <span>Vacant/other</span>
                <strong>{data.vacant}</strong>
              </div>
              {data.maintenanceByStatus.map((row) => (
                <div key={row._id}>
                  <i className="maintenance" />
                  <span>{row._id.replaceAll("_", " ")}</span>
                  <strong>{row.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </article>
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent collections</h2>
              <p>Latest completed payments</p>
            </div>
            <Link href="/admin/payments">
              View payments <Icon name="arrow" />
            </Link>
          </div>
          <div className="activity-list">
            {data.recentPayments.length ? (
              data.recentPayments.map((payment) => (
                <div className="activity-row" key={payment._id}>
                  <span className="activity-avatar">
                    <Icon name="payment" />
                  </span>
                  <div>
                    <strong>{payment.reference}</strong>
                    <span>Rental period {payment.periodMonth}</span>
                  </div>
                  <b>{money(payment.amount)}</b>
                  <time>{new Date(payment.paidAt).toLocaleDateString()}</time>
                </div>
              ))
            ) : (
              <div className="data-state empty">No completed payments yet.</div>
            )}
          </div>
        </article>
        <article className="panel attention-panel">
          <div className="panel-heading">
            <div>
              <h2>Lease expiry outlook</h2>
              <p>Time-sensitive contracts</p>
            </div>
          </div>
          {[
            [data.leaseExpiries.days30, "Expire within 30 days", "red"],
            [data.leaseExpiries.days60, "Expire in days 31 to 60", "amber"],
            [data.leaseExpiries.days90, "Expire in days 61 to 90", "purple"],
          ].map(([count, label, tone]) => (
            <Link href="/admin/leases" key={String(label)}>
              <span className={`attention-icon ${tone}`}>
                <Icon name="document" />
              </span>
              <div>
                <strong>{String(count)} leases</strong>
                <small>{String(label)}</small>
              </div>
              <Icon name="chevron" />
            </Link>
          ))}
        </article>
      </section>
    </>
  );
}
