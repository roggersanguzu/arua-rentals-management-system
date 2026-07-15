import { NextResponse } from "next/server";
import { isApiError,requireApiSession } from "@/lib/api-auth";
import { buildRentalTaxReadiness } from "@/services/tax-service";
export async function GET(request:Request){try{const session=await requireApiSession(["super_admin","admin","property_manager"]);if(isApiError(session))return session;return NextResponse.json(await buildRentalTaxReadiness(new URL(request.url).searchParams))}catch(error){return NextResponse.json({message:error instanceof Error?error.message:"Tax report unavailable."},{status:(error as {status?:number}).status||500})}}
