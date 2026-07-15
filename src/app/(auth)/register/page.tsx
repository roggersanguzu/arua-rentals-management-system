import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export default function RegisterPage() {
  return (
    <div className="auth-form auth-message">
      <span className="auth-icon">
        <Icon name="users" />
      </span>
      <h1>Account invitations</h1>
      <p>
        Arua Rental uses administrator-managed invitations to keep property and
        tenant data private. Ask your property manager to create your account
        from User management.
      </p>
      <Link className="button" href="/login">
        Return to sign in <Icon name="arrow" />
      </Link>
    </div>
  );
}
