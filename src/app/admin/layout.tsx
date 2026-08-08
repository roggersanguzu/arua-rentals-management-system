import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { WorkspaceShell } from "@/components/shared/workspace-shell";
import { ConfirmationProvider } from "@/components/shared/confirmation-provider";
import { readSession } from "@/lib/auth";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await cookies();
  const session = readSession(store.get("arua_rental_session")?.value);
  if (!session) redirect("/login");
  if (session.role === "tenant") redirect("/tenant/dashboard");
  return (
    <ConfirmationProvider>
      <WorkspaceShell role="admin" userName={session.name}>
        {children}
      </WorkspaceShell>
    </ConfirmationProvider>
  );
}
