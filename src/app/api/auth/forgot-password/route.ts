import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { connectDatabase } from "@/lib/db";
import { PasswordReset, User } from "@/models";
import { sendMail } from "@/services/mail-service";
export async function POST(request: Request) {
  const { email } = await request.json().catch(() => ({ email: "" }));
  if (typeof email !== "string")
    return NextResponse.json(
      { message: "Enter a valid email." },
      { status: 400 },
    );
  await connectDatabase();
  const user = await User.findOne({ email: email.toLowerCase() });
  if (user) {
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await PasswordReset.deleteMany({ user: user._id });
    await PasswordReset.create({
      user: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });
    const url = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${token}`;
    await sendMail({
      to: user.email,
      subject: "Reset your Arua Rental password",
      html: `<p>A password reset was requested for your Arua Rental Property Intelligence account.</p><p><a href="${url}">Reset password</a></p><p>This link expires in 30 minutes.</p>`,
    });
  }
  return NextResponse.json({
    message:
      "If the account exists and email delivery is configured, recovery instructions will be sent.",
  });
}
