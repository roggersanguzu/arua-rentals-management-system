import { NextResponse } from "next/server";
import { getMarketplaceUnit } from "@/services/marketplace-service";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){try{return NextResponse.json({data:await getMarketplaceUnit((await params).id)})}catch(error){return NextResponse.json({message:error instanceof Error?error.message:"Rental not found."},{status:(error as {status?:number}).status||500})}}
