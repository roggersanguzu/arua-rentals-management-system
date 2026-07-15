import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { connectDatabase } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword } from "@/services/user-service";
import { writeAudit } from "@/services/audit-service";
export async function GET() {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  await connectDatabase();
  const user = await User.findById(session.userId).lean();
  return NextResponse.json({ data: user });
}
export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  await connectDatabase();
  const input = await request.json();
  const update: Record<string, unknown> = {};
  for (const key of ["name", "phone", "avatar"]) {
    if (input[key] !== undefined) update[key] = input[key];
  }
  if (typeof input.password === "string" && input.password.length >= 8) {
    update.passwordHash = await hashPassword(input.password);
    update.passwordChangedAt = new Date();
  }
  const user = await User.findByIdAndUpdate(
    session.userId,
    { $set: update },
    { new: true, runValidators: true },
  ).lean();
  await writeAudit({
    actor: session.userId,
    action: "update",
    entityType: "user",
    entityId: session.userId,
    description: "Updated own account",
    request,
  });
  return NextResponse.json({ data: user });
}
