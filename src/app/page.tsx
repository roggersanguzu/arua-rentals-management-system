import Link from "next/link";
import { HouseScene } from "@/components/marketing/house-scene";
import { SiteHeader } from "@/components/marketing/site-header";
import { Brand } from "@/components/shared/brand";
import { Icon, type IconName } from "@/components/ui/icon";

const capabilities: {
  icon: IconName;
  title: string;
  text: string;
  signal: string;
  href: string;
}[] = [
  {
    icon: "building",
    title: "Property command centre",
    text: "Connect every property, room, resident and manager in a portfolio structure built for daily decisions.",
    signal: "Portfolio control",
    href: "/login",
  },
  {
    icon: "payment",
    title: "Revenue intelligence",
    text: "Record collections, reconcile references, create secure digital receipts and see rent performance as it changes.",
    signal: "Verified cash flow",
    href: "/login",
  },
  {
    icon: "document",
    title: "Lease foresight",
    text: "Surface contracts approaching expiry across 30, 60 and 90 day windows before vacancies surprise the team.",
    signal: "Renewal readiness",
    href: "/login",
  },
  {
    icon: "maintenance",
    title: "Resident service desk",
    text: "Move repairs from report to assignment, progress and confirmed completion with evidence attached.",
    signal: "Clear accountability",
    href: "/login",
  },
  {
    icon: "chart",
    title: "Predictive portfolio pulse",
    text: "Translate live occupancy, payment and lease records into practical signals that support the next action.",
    signal: "Decision support",
    href: "/login",
  },
  {
    icon: "shield",
    title: "Audit ready operations",
    text: "Keep user, payment, document and account changes in a durable trail with role based access.",
    signal: "Responsible access",
    href: "/login",
  },
];
const journeys = [
  {
    number: "01",
    title: "Build the portfolio",
    text: "Add a property, create its units and assign responsibility from one guided workspace.",
    href: "/login",
  },
  {
    number: "02",
    title: "Welcome the resident",
    text: "Capture the tenant's name, contacts and identity, then connect the correct room and lease.",
    href: "/login",
  },
  {
    number: "03",
    title: "Run the tenancy",
    text: "Record rent, issue receipts, coordinate service requests and keep every stakeholder informed.",
    href: "/login",
  },
  {
    number: "04",
    title: "Anticipate what is next",
    text: "Review expiries, vacancy exposure and monthly performance before planning the next move.",
    href: "/login",
  },
];

export default function Home() {
  return (
    <div className="marketing-page">
      <SiteHeader />
      <main>
        <section className="hero hero-reimagined">
          <div className="hero-grid" />
          <div className="hero-noise" />
          <div className="container hero-inner">
            <div className="hero-copy">
              <Link href="#platform" className="hero-kicker">
                <span />
                <strong>Built in Arua for modern rental operations</strong>
                <Icon name="arrow" />
              </Link>
              <h1>
                See the whole portfolio.
                <br />
                <span>Move with confidence.</span>
              </h1>
              <p>
                Arua Rental Property Intelligence brings tenants, units, leases,
                payments, documents and service requests into one live operating
                system.
              </p>
              <div className="hero-actions">
                <Link href="/login" className="button button-large">
                  <span className="hero-action-label">
                    Open management workspace
                  </span>
                  <Icon name="arrow" />
                </Link>
                <Link
                  href="#experience"
                  className="button button-large button-ghost"
                >
                  <span className="play-button">▶</span>
                  <span className="hero-action-label">Tour the experience</span>
                </Link>
              </div>
              <div className="hero-proof">
                <span>
                  <Icon name="shield" />
                  <b>Secure by design</b>
                  <small>Role based access</small>
                </span>
                <span>
                  <Icon name="chart" />
                  <b>Live intelligence</b>
                  <small>MongoDB signals</small>
                </span>
                <span>
                  <Icon name="check" />
                  <b>Verified records</b>
                  <small>Cloudinary evidence</small>
                </span>
              </div>
            </div>
            <div className="hero-visual">
              <HouseScene />
            </div>
          </div>
          <div className="container hero-metrics">
            <Link href="/login">
              <strong>One</strong>
              <span>Source of operational truth</span>
              <Icon name="arrow" />
            </Link>
            <Link href="/login">
              <strong>30 / 60 / 90</strong>
              <span>Lease expiry visibility</span>
              <Icon name="arrow" />
            </Link>
            <Link href="/login">
              <strong>24 / 7</strong>
              <span>Resident self service</span>
              <Icon name="arrow" />
            </Link>
            <Link href="#security">
              <strong>100%</strong>
              <span>Important actions audited</span>
              <Icon name="arrow" />
            </Link>
          </div>
        </section>
        <section className="portfolio-strip" aria-label="Platform modules">
          <div className="strip-track">
            {[
              "Properties",
              "Rental units",
              "Tenant care",
              "Lease control",
              "Rent collection",
              "Digital receipts",
              "Maintenance",
              "Documents",
              "Analytics",
              "Audit logs",
              "Properties",
              "Rental units",
              "Tenant care",
              "Lease control",
            ].map((item, index) => (
              <Link href="/login" key={`${item}-${index}`}>
                <i />
                {item}
              </Link>
            ))}
          </div>
        </section>
        <section className="section platform-section" id="platform">
          <div className="container">
            <div className="section-heading">
              <div>
                <div className="eyebrow">A complete operating system</div>
                <h2>
                  Every rental workflow,
                  <br />
                  properly connected.
                </h2>
              </div>
              <p>
                Each module carries its context forward. Teams spend less time
                chasing records and more time acting on information they can
                trust.
              </p>
            </div>
            <div className="capability-grid">
              {capabilities.map((item, index) => (
                <Link
                  href={item.href}
                  key={item.title}
                  className="capability-card"
                >
                  <span className="capability-number">0{index + 1}</span>
                  <div className="capability-icon">
                    <Icon name={item.icon} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <footer>
                    <span>{item.signal}</span>
                    <Icon name="arrow" />
                  </footer>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="section experience-section" id="experience">
          <div className="container">
            <div className="experience-intro">
              <div>
                <div className="eyebrow">Information that moves naturally</div>
                <h2>
                  From a new property
                  <br />
                  to a stronger portfolio.
                </h2>
              </div>
              <p>
                The system follows the way real rental work happens. Every stage
                opens the next one with the right context already attached.
              </p>
            </div>
            <div className="journey-grid">
              {journeys.map((item) => (
                <Link
                  href={item.href}
                  className="journey-card"
                  key={item.number}
                >
                  <span>{item.number}</span>
                  <div className="journey-line">
                    <i />
                  </div>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <b>
                      Open workflow <Icon name="arrow" />
                    </b>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className="section workflow-section">
          <div className="container workflow-grid">
            <div className="workflow-copy">
              <div className="eyebrow">A calmer way to operate</div>
              <h2>
                Activity becomes insight.
                <br />
                Insight becomes action.
              </h2>
              <p>
                Arua Rental keeps the operational record and the next decision
                in the same place. Ownership stays visible, deadlines stay close
                and residents stay informed.
              </p>
              <ol>
                <li className="workflow-step">
                  <span>01</span>
                  <div>
                    <strong>Capture the real situation</strong>
                    <p>
                      Names, rooms, payments, files and conversations enter the
                      correct business context.
                    </p>
                  </div>
                </li>
                <li className="workflow-step">
                  <span>02</span>
                  <div>
                    <strong>Give every action an owner</strong>
                    <p>
                      Assignments, status changes and due dates remain visible
                      across authorized teams.
                    </p>
                  </div>
                </li>
                <li className="workflow-step">
                  <span>03</span>
                  <div>
                    <strong>Read the portfolio early</strong>
                    <p>
                      Dashboards turn current records into renewal, vacancy and
                      revenue signals.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
            <Link href="/login" className="workflow-command">
              <div className="command-top">
                <span className="command-brand">
                  <Brand compact linked={false} />
                </span>
                <div>
                  <small>ARUA RENTAL</small>
                  <strong>Portfolio command centre</strong>
                </div>
                <span className="command-live">
                  <i />
                  Live
                </span>
              </div>
              <div className="command-body">
                <aside>
                  <i className="active">
                    <Icon name="home" />
                  </i>
                  <i>
                    <Icon name="building" />
                  </i>
                  <i>
                    <Icon name="users" />
                  </i>
                  <i>
                    <Icon name="payment" />
                  </i>
                  <i>
                    <Icon name="chart" />
                  </i>
                </aside>
                <div className="command-content">
                  <div className="command-welcome">
                    <div>
                      <small>Wednesday overview</small>
                      <strong>Operations are in focus</strong>
                    </div>
                    <span>
                      <Icon name="bell" />
                    </span>
                  </div>
                  <div className="command-stats">
                    <div>
                      <span>Occupancy</span>
                      <strong>94.8%</strong>
                      <i style={{ width: "94.8%" }} />
                    </div>
                    <div>
                      <span>Rent collected</span>
                      <strong>UGX 48.6m</strong>
                      <i style={{ width: "82%" }} />
                    </div>
                    <div>
                      <span>Open service</span>
                      <strong>12</strong>
                      <i style={{ width: "42%" }} />
                    </div>
                  </div>
                  <div className="command-lower">
                    <div className="command-chart">
                      <span>Collection performance</span>
                      <div>
                        {[38, 54, 46, 68, 61, 78, 72, 92, 84, 96].map(
                          (height, index) => (
                            <i key={index} style={{ height: `${height}%` }} />
                          ),
                        )}
                      </div>
                    </div>
                    <div className="command-actions">
                      <span>Needs attention</span>
                      <b>
                        <Icon name="document" />5 leases approaching renewal
                      </b>
                      <b>
                        <Icon name="maintenance" />3 urgent requests assigned
                      </b>
                      <b>
                        <Icon name="payment" />2 payments awaiting review
                      </b>
                    </div>
                  </div>
                </div>
              </div>
              <div className="command-footer">
                Enter the live workspace <Icon name="arrow" />
              </div>
            </Link>
          </div>
        </section>
        <section className="section security-section" id="security">
          <div className="container security-card">
            <div className="security-orbit">
              <span>
                <Icon name="shield" />
              </span>
              <i />
              <i />
              <i />
            </div>
            <div>
              <div className="eyebrow">Trust is essential</div>
              <h2>Built for responsible access.</h2>
              <p>
                Signed sessions, role specific portals, encrypted passwords,
                protected evidence and auditable business events safeguard
                sensitive rental information.
              </p>
              <div className="security-points">
                <Link href="/login">
                  <Icon name="check" />
                  Role based workspaces
                </Link>
                <Link href="/login">
                  <Icon name="check" />
                  Secure account sessions
                </Link>
                <Link href="/login">
                  <Icon name="check" />
                  Complete activity trails
                </Link>
                <Link href="/login">
                  <Icon name="check" />
                  Protected evidence
                </Link>
              </div>
            </div>
          </div>
        </section>
        <section className="cta-section">
          <div className="container cta-card">
            <div>
              <span>
                A better rental experience starts with one clear record.
              </span>
              <h2>Bring your Arua portfolio into focus.</h2>
            </div>
            <Link href="/login" className="button button-large button-light">
              Open management workspace <Icon name="arrow" />
            </Link>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="container footer-main">
          <div>
            <Brand />
            <p>
              Property intelligence for transparent operations, stronger
              resident service and confident growth.
            </p>
            <Link
              className="footer-whatsapp"
              href="https://wa.me/256786553418"
              target="_blank"
            >
              WhatsApp support: +256 786 553 418
            </Link>
          </div>
          <div>
            <strong>Platform</strong>
            <a href="#platform">Capabilities</a>
            <a href="#experience">Information flow</a>
            <a href="#security">Security</a>
          </div>
          <div>
            <strong>Workspaces</strong>
            <Link href="/login">Management portal</Link>
            <Link href="/login">Resident portal</Link>
            <Link href="/forgot-password">Account recovery</Link>
          </div>
          <div>
            <strong>Operations</strong>
            <Link href="/login">Property control</Link>
            <Link href="/login">Payment records</Link>
            <Link href="/login">Service requests</Link>
          </div>
        </div>
        <div className="container footer-note">
          <span>
            © {new Date().getFullYear()} Arua Rental Property Intelligence. All
            rights reserved.
          </span>
          <span>Designed for transparent rental management in Arua.</span>
        </div>
      </footer>
    </div>
  );
}
