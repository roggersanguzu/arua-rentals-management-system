import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In to Arua Rental Management Software",
  description:
    "Access the Arua Rental Property Intelligence workspace for property management, rent collection, leasing and rental operations in Uganda.",
  alternates: { canonical: "/login" },
  robots: { index: true, follow: true },
};
export default function LoginPage() {
  return <LoginForm />;
}
