import Link from "next/link";
import Image from "next/image";
import { SiteHeader } from "@/components/marketing/site-header";
import { Brand } from "@/components/shared/brand";
import { Icon, type IconName } from "@/components/ui/icon";

const operations: { icon: IconName; title: string; text: string; meta: string }[] = [
  { icon: "building", title: "Portfolio management", text: "Properties, units, occupancy and teams in one structured record.", meta: "Properties and units" },
  { icon: "payment", title: "Rent and accounting", text: "Track collections, balances and verified receipts without duplicate entry.", meta: "Payments and receipts" },
  { icon: "document", title: "Leasing", text: "Keep agreements, renewal windows and resident records connected.", meta: "Leases and documents" },
  { icon: "maintenance", title: "Maintenance", text: "Assign service requests, follow progress and retain completion evidence.", meta: "Requests and vendors" },
  { icon: "chart", title: "Reporting", text: "Read occupancy, collections and portfolio performance from current data.", meta: "Analytics and exports" },
  { icon: "shield", title: "Controls and audit", text: "Give each role the right access and keep important actions traceable.", meta: "Security and audit logs" },
];

const audiences = [
  { title: "Property managers", text: "Coordinate teams, residents, collections and service across a growing portfolio." },
  { title: "Landlords", text: "See the position of every property without waiting for a spreadsheet or monthly update." },
  { title: "Residents", text: "Find a home, access tenancy information and raise service requests in one place." },
];

function CommandCentre() {
  return (
    <Link href="/login" className="hero-command" aria-label="Enter the Arua Rental live workspace">
      <div className="hc-topbar">
        <div className="hc-brand"><span>AR</span><div><small>ARUA RENTAL</small><strong>Portfolio command centre</strong></div></div>
        <span className="hc-live"><i /> Live</span>
      </div>
      <div className="hc-body">
        <aside aria-hidden="true">
          {["home", "building", "users", "payment", "maintenance", "chart"].map((icon, index) => (
            <span className={index === 0 ? "active" : ""} key={icon}><Icon name={icon as IconName} /></span>
          ))}
        </aside>
        <div className="hc-content">
          <div className="hc-heading"><div><small>Wednesday overview</small><strong>Operations are in focus</strong></div><span><Icon name="bell" /></span></div>
          <div className="hc-stats">
            <div><span>Occupancy</span><strong>94.8%</strong><small>284 active units</small></div>
            <div><span>Rent collected</span><strong>UGX 48.6m</strong><small>82% reconciled</small></div>
            <div><span>Open service</span><strong>12</strong><small>3 urgent</small></div>
          </div>
          <div className="hc-lower">
            <div className="hc-chart"><div><span>Collection performance</span><b>+8.4%</b></div><div className="hc-bars">{[42, 55, 48, 67, 58, 76, 72, 89, 82, 96].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><div className="hc-months"><span>Mar</span><span>Dec</span></div></div>
            <div className="hc-attention"><div><span>Needs attention</span><b>10 items</b></div><p><Icon name="document" /> 5 leases approaching renewal</p><p><Icon name="maintenance" /> 3 urgent requests assigned</p><p><Icon name="payment" /> 2 payments awaiting review</p></div>
          </div>
        </div>
      </div>
      <div className="hc-footer"><span>Live portfolio data, one operating view</span><b>Enter the live workspace <Icon name="arrow" /></b></div>
    </Link>
  );
}

export default function Home() {
  return (
    <div className="marketing-page landing-v3">
      <SiteHeader />
      <main>
        <section className="lp-hero">
          <div className="lp-photo">
            <Image
              src="/images/arua-apartments-hero.png"
              alt="Modern apartment property managed with Arua Rental Management Software in Uganda"
              fill
              priority
              sizes="100vw"
              quality={82}
            />
          </div>
          <div className="container lp-hero-grid">
            <div className="lp-hero-copy">
              <div className="lp-eyebrow"><i /> Rental operations, properly connected</div>
              <h1>Rental management software built for Arua property operations.</h1>
              <p>Arua Rental Property Intelligence connects leasing, rent collection, maintenance, documents and reporting for landlords and property managers across Uganda.</p>
              <div className="lp-actions">
                <Link href="/login" className="button lp-primary">Open management workspace <Icon name="arrow" /></Link>
                <Link href="/rentals" className="button lp-secondary">Browse available rentals</Link>
              </div>
              <div className="lp-assurances">
                <span><Icon name="check" /> Role-based access</span>
                <span><Icon name="check" /> Live portfolio records</span>
                <span><Icon name="check" /> Auditable activity</span>
              </div>
            </div>
            <CommandCentre />
          </div>
        </section>

        <section className="lp-context" aria-label="Platform summary">
          <div className="container">
            <p>One system for the work between a signed lease and a well-run portfolio.</p>
            <div><span>Properties</span><span>Tenants</span><span>Rent</span><span>Leases</span><span>Maintenance</span><span>Reports</span></div>
          </div>
        </section>

        <section className="lp-section" id="platform">
          <div className="container">
            <div className="lp-section-head"><div><span className="lp-label">The platform</span><h2>Core operations, without the workarounds.</h2></div><p>Each workflow shares the same property, tenant and financial context. Records stay useful from the front desk to portfolio review.</p></div>
            <div className="lp-operation-grid">
              {operations.map((item) => <Link href="/login" id={item.title.toLowerCase().replaceAll(" ", "-").replace("-and-", "-and-")} className="lp-operation" key={item.title}><div><Icon name={item.icon} /><span>{item.meta}</span></div><h3>{item.title}</h3><p>{item.text}</p><b>Explore capability <Icon name="arrow" /></b></Link>)}
            </div>
          </div>
        </section>

        <section className="lp-section lp-audience-section" id="solutions">
          <div className="container lp-audience-grid">
            <div className="lp-audience-copy"><span className="lp-label">Arua Property Intelligence</span><h2>Rental management software for every property stakeholder.</h2><p>Clear workspaces help each stakeholder act without exposing information they do not need.</p><Link href="/login">See how the workspaces connect <Icon name="arrow" /></Link></div>
            <div className="lp-audience-list">{audiences.map((item, index) => <Link id={["property-managers", "landlords", "residents"][index]} href={index === 2 ? "/rentals" : "/login"} key={item.title}><span>0{index + 1}</span><div><h3>{item.title}</h3><p>{item.text}</p></div><Icon name="arrow" /></Link>)}</div>
          </div>
        </section>

        <section className="lp-section lp-control" id="security">
          <div className="container lp-control-card"><div><span className="lp-label">Arua Property Intelligence</span><h2>Property intelligence for confident rental operations.</h2></div><div className="lp-control-points"><p><Icon name="shield" /><span><b>Responsible access</b>Role-specific workspaces and protected sessions.</span></p><p><Icon name="document" /><span><b>Reliable records</b>Documents and evidence stay connected to the right workflow.</span></p><p><Icon name="chart" /><span><b>Operational reporting</b>Renewal, occupancy and revenue signals stay visible.</span></p></div></div>
        </section>

        <section className="lp-final">
          <div className="container"><div><span>Ready to see the complete picture?</span><h2>Put your rental operations in focus.</h2></div><div><Link href="/login" className="button lp-light">Enter the workspace <Icon name="arrow" /></Link><Link href="/rentals">Find a rental</Link></div></div>
        </section>
      </main>
      <footer className="lp-footer" id="support"><div className="container"><div><Brand /><p>Property operations for landlords, managers and residents in Arua.</p></div><div><strong>Product</strong><a href="#platform">Platform</a><a href="#solutions">Solutions</a><a href="#security">Security</a></div><div><strong>Access</strong><Link href="/login">Management workspace</Link><Link href="/rentals">Available rentals</Link><Link href="/forgot-password">Account recovery</Link></div><div><strong>Support</strong><Link href="https://wa.me/256786553418" target="_blank">WhatsApp support</Link><span>+256 786 553 418</span></div></div><div className="container lp-footer-base"><span>© {new Date().getFullYear()} Arua Rental Property Intelligence</span><span>Built for transparent rental management.</span></div></footer>
    </div>
  );
}
