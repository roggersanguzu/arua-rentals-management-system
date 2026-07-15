import { NextResponse } from "next/server";
import { listMarketplaceUnits } from "@/services/marketplace-service";
export async function GET(request:Request){try{return NextResponse.json(await listMarketplaceUnits(new URL(request.url).searchParams))}catch(error){return NextResponse.json({message:error instanceof Error?error.message:"Search failed."},{status:(error as {status?:number}).status||500})}}
