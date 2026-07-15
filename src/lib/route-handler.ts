import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "./api-auth";
import { createResource, listResource } from "@/services/resource-service";

function errorResponse(error:unknown){const value=error as {message?:string;status?:number;code?:number;name?:string};const status=value.status||(value.code===11000?409:value.name==="ValidationError"||value.name==="CastError"?400:500);return NextResponse.json({message:value.code===11000?"A record with that unique value already exists.":value.message||"Unexpected server error."},{status});}
export function collectionHandlers(resource:string){return {
  async GET(request:Request){try{const session=await requireApiSession();if(isApiError(session))return session;return NextResponse.json(await listResource(resource,session,new URL(request.url).searchParams));}catch(error){return errorResponse(error)}},
  async POST(request:Request){try{const session=await requireApiSession();if(isApiError(session))return session;const body=await request.json();return NextResponse.json({data:await createResource(resource,session,body,request)},{status:201});}catch(error){return errorResponse(error)}},
}}
export { errorResponse };
