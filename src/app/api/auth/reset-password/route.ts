import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { connectDatabase } from "@/lib/db";
import { PasswordReset, User } from "@/models";
import { hashPassword } from "@/services/user-service";
export async function POST(request: Request) {
  const { token, password } = await request.json().catch(() => ({}));
  if (
    typeof token !== "string" ||
    typeof password !== "string" ||
    password.length < 8
  )
    return NextResponse.json(
      {
        message:
          "A valid token and password of at least 8 characters are required.",
      },
      { status: 400 },
    );
  await connectDatabase();
  const reset = await PasswordReset.findOne({
    tokenHash: createHash("sha256").update(token).digest("hex"),
    expiresAt: { $gt: new Date() },
    usedAt: null,
  });
  if (!reset)
    return NextResponse.json(
      { message: "This reset link is invalid or expired." },
      { status: 400 },
    );
  await User.findByIdAndUpdate(reset.user, {
    passwordHash: await hashPassword(password),
    passwordChangedAt: new Date(),
  });
  reset.usedAt = new Date();
  await reset.save();
  return NextResponse.json({ message: "Password updated successfully." });
}
