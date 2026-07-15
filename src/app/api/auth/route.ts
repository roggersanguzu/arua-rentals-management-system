import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";
import { ensureSuperAdmin } from "@/services/user-service";
import { User } from "@/models/User";
import { writeAudit } from "@/services/audit-service";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: string; password?: string } | null;
  if(!body?.email||!body.password)return NextResponse.json({message:"Email and password are required."},{status:400});
  try { await ensureSuperAdmin(); } catch(error) { return NextResponse.json({message:error instanceof Error?error.message:"Database unavailable."},{status:503}); }
  const user=await User.findOne({email:body.email.trim().toLowerCase()}).select("+passwordHash");
  if(!user||!(await bcrypt.compare(body.password,user.passwordHash)))return NextResponse.json({message:"The email or password is incorrect."},{status:401});
  if(user.status!=="active")return NextResponse.json({message:"This account is suspended or awaiting activation."},{status:403});
  user.lastLoginAt=new Date();await user.save();const redirectTo=user.role==="tenant"?"/tenant/dashboard":"/admin/dashboard";
  const response = NextResponse.json({ ok: true, redirectTo, user:{name:user.name,email:user.email,role:user.role} });
  response.cookies.set("arua_rental_session", createSession({ userId:String(user._id),email:user.email, role:user.role, name:user.name, expiresAt: Date.now() + 1000 * 60 * 60 * 12 }), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 12,
  });
  await writeAudit({actor:String(user._id),action:"login",entityType:"session",description:"User signed in",request});
  return response;
}

export function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("arua_rental_session", "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
