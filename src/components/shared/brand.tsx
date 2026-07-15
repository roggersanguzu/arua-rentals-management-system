import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function Brand({ compact = false, linked = true }: { compact?: boolean; linked?: boolean }) {
  const content = (
    <>
      <span className="brand-mark"><Icon name="building" /></span>
      {!compact && <span className="brand-copy"><strong>Arua Rental</strong><small>Property Intelligence</small></span>}
    </>
  );

  if (!linked) return <span className="brand" aria-hidden="true">{content}</span>;

  return <Link href="/" className="brand" aria-label="Arua Rental Property Intelligence home">{content}</Link>;
}
