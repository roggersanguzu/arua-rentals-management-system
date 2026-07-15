import Link from "next/link";
import { Brand } from "@/components/shared/brand";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Icon } from "@/components/ui/icon";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link href="/" className="auth-back">
          <Icon name="arrow" /> Back to website
        </Link>
        <div className="auth-aside-content">
          <div className="auth-quote-mark">“</div>
          <blockquote>
            Property operations become remarkably simple when every record,
            payment and conversation lives in one trusted place.
          </blockquote>
          <div className="auth-proof">
            <div>
              <strong>99.9%</strong>
              <span>Platform uptime target</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Portfolio visibility</span>
            </div>
          </div>
        </div>
        <div className="auth-grid-art">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </section>
      <section className="auth-main">
        <div className="auth-top">
          <Brand />
          <ThemeToggle />
        </div>
        <div className="auth-card">{children}</div>
        <footer>
          © {new Date().getFullYear()} Arua Rental · Privacy · Security
        </footer>
      </section>
    </main>
  );
}
