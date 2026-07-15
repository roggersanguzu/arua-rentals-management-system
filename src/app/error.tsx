"use client";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="route-state">
      <section className="state-card error-state-card">
        <span>
          <Icon name="maintenance" />
        </span>
        <div className="eyebrow">Something needs attention</div>
        <h1>We could not complete that action.</h1>
        <p>
          Your saved information is safe. Try the action again or return to the
          workspace.
        </p>
        <div>
          <button type="button" className="button" onClick={reset}>
            <Icon name="check" />
            Try again
          </button>
          <Link className="button button-ghost" href="/">
            Return homes
          </Link>
        </div>
      </section>
    </main>
  );
}
