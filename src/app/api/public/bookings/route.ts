import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createMarketplaceBooking,trackMarketplaceBooking } from "@/services/marketplace-service";
function failure(error:unknown){const message=error instanceof ZodError?error.issues[0]?.message:error instanceof Error?error.message:"Unable to process the request.";return NextResponse.json({message},{status:error instanceof ZodError?400:(error as {status?:number}).status||500})}
export async function POST(request:Request){try{return NextResponse.json({data:await createMarketplaceBooking(await request.json())},{status:201})}catch(error){return failure(error)}}
export async function PUT(request:Request){try{return NextResponse.json({data:await trackMarketplaceBooking(await request.json())})}catch(error){return failure(error)}}
