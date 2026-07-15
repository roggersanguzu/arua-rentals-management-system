import { AuditLog } from "@/models/AuditLog";

export async function writeAudit(input:{actor?:string;action:string;entityType:string;entityId?:string;description?:string;before?:unknown;after?:unknown;request?:Request}) {
  try { await AuditLog.create({...input,ip:input.request?.headers.get("x-forwarded-for")?.split(",")[0],userAgent:input.request?.headers.get("user-agent")}); } catch(error) { console.error("Audit write failed",error); }
}
