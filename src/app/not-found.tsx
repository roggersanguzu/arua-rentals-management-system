import Link from "next/link";
import { Icon } from "@/components/ui/icon";
export default function NotFound() {
  return (
    <main className="route-state">
      <section className="state-card">
        <span>
          <Icon name="building" />
        </span>
        <div className="eyebrow">Page 404</div>
        <h1>This address is not part of the property map.</h1>
        <p>
          The page may have moved, or your account may not have access to this
          workspace.
        </p>
        <div>
          <Link className="button" href="/">
            <Icon name="home" />
            Return home
          </Link>
          <Link className="button button-ghost" href="/login">
            Open workspace
          </Link>
        </div>
      </section>
    </main>
  );
}
