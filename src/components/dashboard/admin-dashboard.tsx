import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { StatCard } from "./stat-card";

const activity = [
  {
    initials: "AM",
    title: "Rent payment received",
    detail: "Amina M. · Unit A-204",
    value: "+$1,240",
    time: "8 min",
  },
  {
    initials: "JK",
    title: "Maintenance request assigned",
    detail: "James K. · Plumbing · B-12",
    value: "Assigned",
    time: "24 min",
  },
  {
    initials: "SN",
    title: "Lease renewal completed",
    detail: "Sarah N. · Willow Court 04",
    value: "12 months",
    time: "1 hr",
  },
  {
    initials: "DL",
    title: "New tenant account activated",
    detail: "David L. · Riverside 18",
    value: "Active",
    time: "3 hrs",
  },
];

export function AdminDashboard() {
  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow">Portfolio command center</div>
          <h1>Good morning, Administrator</h1>
          <p>Here is what is happening across your properties today.</p>
        </div>
        <div className="heading-actions">
          <button className="button button-ghost">
            <Icon name="document" /> Export report
          </button>
          <Link href="/admin/properties" className="button">
            <Icon name="plus" /> Add property
          </Link>
        </div>
      </section>
      <section className="stats-grid">
        <StatCard
          label="Portfolio properties"
          value="18"
          detail="3 added this quarter"
          icon="building"
        />
        <StatCard
          label="Occupied units"
          value="284"
          detail="94.8% occupancy rate"
          icon="key"
          tone="green"
        />
        <StatCard
          label="Rent collected"
          value="$248.6k"
          detail="+12.4% vs last month"
          icon="payment"
          tone="purple"
        />
        <StatCard
          label="Open work orders"
          value="17"
          detail="4 require attention"
          icon="maintenance"
          tone="amber"
        />
      </section>
      <section className="dashboard-grid">
        <article className="panel revenue-panel">
          <div className="panel-heading">
            <div>
              <h2>Revenue performance</h2>
              <p>Collections across the last six months</p>
            </div>
            <select aria-label="Revenue period" defaultValue="6">
              <option value="6">Last 6 months</option>
            </select>
          </div>
          <div className="revenue-summary">
            <div>
              <strong>$248,620</strong>
              <span>
                <b>↑ 12.4%</b> from last month
              </span>
            </div>
            <div className="chart-legend">
              <span>
                <i className="current" />
                Collected
              </span>
              <span>
                <i className="previous" />
                Expected
              </span>
            </div>
          </div>
          <div className="bar-chart" aria-label="Revenue chart">
            <div className="y-axis">
              <span>$300k</span>
              <span>$200k</span>
              <span>$100k</span>
              <span>$0</span>
            </div>
            {[
              [55, 70, "Feb"],
              [62, 74, "Mar"],
              [58, 76, "Apr"],
              [71, 82, "May"],
              [78, 86, "Jun"],
              [84, 91, "Jul"],
            ].map(([a, b, label]) => (
              <div className="bar-group" key={label}>
                <div className="bars">
                  <i style={{ height: `${b}%` }} />
                  <b style={{ height: `${a}%` }} />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel occupancy-panel">
          <div className="panel-heading">
            <div>
              <h2>Portfolio occupancy</h2>
              <p>300 total rentable units</p>
            </div>
            <Link href="/admin/units">
              View units <Icon name="arrow" />
            </Link>
          </div>
          <div className="occupancy-visual">
            <div className="donut">
              <div>
                <strong>94.8%</strong>
                <span>Occupied</span>
              </div>
            </div>
            <div className="occupancy-list">
              <div>
                <i className="occupied" />
                <span>Occupied</span>
                <strong>284</strong>
              </div>
              <div>
                <i className="vacant" />
                <span>Vacant</span>
                <strong>12</strong>
              </div>
              <div>
                <i className="maintenance" />
                <span>Maintenance</span>
                <strong>4</strong>
              </div>
            </div>
          </div>
          <div className="forecast-note">
            <Icon name="chart" />
            <div>
              <strong>Vacancy forecast</strong>
              <span>5 units may become available in the next 60 days.</span>
            </div>
          </div>
        </article>
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Latest events across your portfolio</p>
            </div>
            <Link href="/admin/audit-logs">
              View audit log <Icon name="arrow" />
            </Link>
          </div>
          <div className="activity-list">
            {activity.map((item) => (
              <div className="activity-row" key={item.title}>
                <span className="activity-avatar">{item.initials}</span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </div>
                <b>{item.value}</b>
                <time>{item.time}</time>
              </div>
            ))}
          </div>
        </article>
        <article className="panel attention-panel">
          <div className="panel-heading">
            <div>
              <h2>Needs attention</h2>
              <p>Time-sensitive items</p>
            </div>
          </div>
          <Link href="/admin/leases">
            <span className="attention-icon amber">
              <Icon name="document" />
            </span>
            <div>
              <strong>8 leases expiring soon</strong>
              <small>Within the next 60 days</small>
            </div>
            <Icon name="chevron" />
          </Link>
          <Link href="/admin/payments">
            <span className="attention-icon red">
              <Icon name="payment" />
            </span>
            <div>
              <strong>6 overdue payments</strong>
              <small>$7,420 outstanding</small>
            </div>
            <Icon name="chevron" />
          </Link>
          <Link href="/admin/maintenance">
            <span className="attention-icon purple">
              <Icon name="maintenance" />
            </span>
            <div>
              <strong>4 urgent work orders</strong>
              <small>Awaiting assignment</small>
            </div>
            <Icon name="chevron" />
          </Link>
        </article>
      </section>
    </>
  );
}
