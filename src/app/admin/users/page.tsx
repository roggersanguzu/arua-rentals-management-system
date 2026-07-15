import type { Metadata } from "next";
import { UserManager } from "@/components/users/user-manager";

export const metadata: Metadata = { title: "User management | Arua Rental" };
export default function UsersPage() {
  return <UserManager />;
}
