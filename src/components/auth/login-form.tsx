"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/icon";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.get("email"),
        password: data.get("password"),
      }),
    });
    const result = (await response.json()) as {
      message?: string;
      redirectTo?: string;
    };
    if (!response.ok) {
      setError(result.message || "Unable to sign in.");
      setLoading(false);
      return;
    }
    router.push(result.redirectTo || "/admin/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="auth-form">
      <div className="auth-title">
        <span className="auth-icon">
          <Icon name="key" />
        </span>
        <div>
          <h1>Welcome back</h1>
          <p>Sign in to your secure management workspace.</p>
        </div>
      </div>
      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}
      <label>
        Email address
        <div className="field">
          <Icon name="users" />
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            placeholder="rental@managment.com"
          />
        </div>
      </label>
      <label>
        Password
        <div className="field">
          <Icon name="key" />
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            required
            placeholder="Enter your password"
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </label>
      <div className="form-options">
        <label className="checkbox">
          <input type="checkbox" /> <span>Keep me signed in</span>
        </label>
        <Link href="/forgot-password">Forgot password?</Link>
      </div>
      <button className="button auth-submit" disabled={loading}>
        {loading ? (
          <span className="spinner" />
        ) : (
          <>
            Sign in securely <Icon name="arrow" />
          </>
        )}
      </button>
      <div className="auth-security">
        <Icon name="shield" />
        <span>
          Your session uses a signed, HTTP-only cookie and expires
          automatically.
        </span>
      </div>
    </form>
  );
}
