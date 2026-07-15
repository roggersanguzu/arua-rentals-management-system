import { createHmac, timingSafeEqual } from "node:crypto";

export type Session = {
  userId: string;
  email: string;
  role: "super_admin" | "admin" | "property_manager" | "tenant";
  name: string;
  expiresAt: number;
};

function secret() {
  return process.env.AUTH_SECRET || "development-only-change-me";
}
function encode(value: string) {
  return Buffer.from(value).toString("base64url");
}

export function createSession(session: Session) {
  const payload = encode(JSON.stringify(session));
  const signature = createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function readSession(token?: string): Session | null {
  if (!token) return null;
  const [payload, supplied] = token.split(".");
  if (!payload || !supplied) return null;
  const expected = createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString(),
    ) as Session;
    return session.expiresAt > Date.now() ? session : null;
  } catch {
    return null;
  }
}
