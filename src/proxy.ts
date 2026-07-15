import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";

export function proxy(request:NextRequest){
  const session=readSession(request.cookies.get("arua_rental_session")?.value);
  const {pathname}=request.nextUrl;
  const adminPath=pathname.startsWith("/admin");
  const tenantPath=pathname.startsWith("/tenant");
  if((adminPath||tenantPath)&&!session){const login=new URL("/login",request.url);login.searchParams.set("next",pathname);return NextResponse.redirect(login)}
  if(session&&adminPath&&session.role==="tenant")return NextResponse.redirect(new URL("/tenant/dashboard",request.url));
  if(session&&tenantPath&&session.role!=="tenant")return NextResponse.redirect(new URL("/admin/dashboard",request.url));
  if(session&&pathname==="/login")return NextResponse.redirect(new URL(session.role==="tenant"?"/tenant/dashboard":"/admin/dashboard",request.url));
  return NextResponse.next();
}

export const config={matcher:["/admin/:path*","/tenant/:path*","/login"]};
