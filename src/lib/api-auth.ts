import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { readSession, type Session } from "./auth";

export type AppRole = "super_admin" | "admin" | "property_manager" | "tenant";
export async function getApiSession() {
  const store = await cookies();
  return readSession(store.get("arua_rental_session")?.value);
}
export async function requireApiSession(
  roles?: AppRole[],
): Promise<Session | NextResponse> {
  const session = await getApiSession();
  if (!session)
    return NextResponse.json(
      { message: "Authentication required." },
      { status: 401 },
    );
  if (roles && !roles.includes(session.role))
    return NextResponse.json(
      { message: "You do not have permission for this action." },
      { status: 403 },
    );
  return session;
}
export function isApiError(
  value: Session | NextResponse,
): value is NextResponse {
  return value instanceof NextResponse;
}
