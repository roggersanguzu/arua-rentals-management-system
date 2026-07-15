import bcrypt from "bcryptjs";
import { User } from "@/models/User";
import { connectDatabase } from "@/lib/db";

export async function ensureSuperAdmin() {
  await connectDatabase();
  const email=process.env.SUPERADMIN_EMAIL?.toLowerCase(); const password=process.env.SUPERADMIN_PASSWORD;
  if(!email||!password) throw new Error("SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD must be configured.");
  let user=await User.findOne({email}).select("+passwordHash");
  if(!user) user=await User.create({name:"System Administrator",email,passwordHash:await bcrypt.hash(password,12),role:"super_admin",status:"active"});
  return user;
}

export async function hashPassword(password:string){return bcrypt.hash(password,12)}
