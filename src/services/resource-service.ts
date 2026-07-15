import type { Model, PopulateOptions, QueryFilter } from "mongoose";
import { connectDatabase } from "@/lib/db";
import type { Session } from "@/lib/auth";
import { AuditLog, Document, Lease, MaintenanceRequest, Notification, Payment, Property, Receipt, Report, ReportedIssue, Tenant, Unit, User } from "@/models";
import { hashPassword } from "./user-service";
import { writeAudit } from "./audit-service";
import { createReceiptForPayment } from "./receipt-service";
import { notifyUser } from "./notification-service";
import { buildReport } from "./report-service";
import { deleteAsset } from "@/lib/cloudinary";

type RecordShape=Record<string,unknown>;
type ResourceConfig={model:Model<RecordShape>;search:string[];populate?:(string|PopulateOptions)[];readRoles?:Session["role"][];writeRoles?:Session["role"][]};
const managers:Session["role"][]=["super_admin","admin","property_manager"];
const configs:Record<string,ResourceConfig>={
  properties:{model:Property,search:["name","code","address.city"],writeRoles:managers},
  units:{model:Unit,search:["unitNumber","type"],populate:["property"],writeRoles:managers},
  tenants:{model:Tenant,search:["nationalId","occupation"],populate:["user","unit"],writeRoles:[...managers,"tenant"]},
  leases:{model:Lease,search:["status"],populate:[{path:"tenant",populate:{path:"user"}},"property","unit"],writeRoles:managers},
  payments:{model:Payment,search:["reference","periodMonth"],populate:[{path:"tenant",populate:{path:"user"}},"lease","unit"],writeRoles:managers},
  receipts:{model:Receipt,search:["receiptNumber"],populate:[{path:"tenant",populate:{path:"user"}},"payment"],writeRoles:managers},
  maintenance:{model:MaintenanceRequest,search:["requestNumber","title","description"],populate:[{path:"tenant",populate:{path:"user"}},"unit","assignee"],writeRoles:[...managers,"tenant"]},
  issues:{model:ReportedIssue,search:["issueNumber","title","description","kind"],populate:[{path:"tenant",populate:{path:"user"}},"unit"],writeRoles:[...managers,"tenant"]},
  documents:{model:Document,search:["title","category"],writeRoles:managers},
  notifications:{model:Notification,search:["title","message","type"],populate:["user"],writeRoles:managers},
  users:{model:User,search:["name","email","phone","role"],writeRoles:["super_admin","admin"]},
  reports:{model:Report,search:["name","type"],populate:["generatedBy"],writeRoles:managers},
  "audit-logs":{model:AuditLog,search:["action","entityType","description"],populate:["actor"],writeRoles:["super_admin","admin"]},
};

export function hasResource(name:string){return Boolean(configs[name])}
function manager(session:Session){return managers.includes(session.role)}
async function tenantFor(session:Session){return Tenant.findOne({user:session.userId}).lean() as Promise<(RecordShape&{_id:unknown;unit?:unknown})|null>}
async function scopeFilter(resource:string,session:Session):Promise<QueryFilter<RecordShape>>{
  if(resource==="audit-logs"){if(session.role==="super_admin")return {};if(manager(session)){const protectedActors=await User.find({role:"super_admin"}).distinct("_id");return {actor:{$nin:protectedActors}};}return {actor:session.userId};}
  if(manager(session))return {};
  if(resource==="notifications")return {user:session.userId}; if(resource==="users")return {_id:session.userId};
  const tenant=await tenantFor(session); if(!tenant)return {_id:null};
  if(["leases","payments","receipts","maintenance","issues"].includes(resource))return {tenant:tenant._id};
  if(resource==="units")return {_id:tenant.unit}; if(resource==="tenants")return {_id:tenant._id};
  if(resource==="documents")return {ownerId:{$in:[tenant._id,session.userId]}};
  return {_id:null};
}
function serialize(value:unknown){return JSON.parse(JSON.stringify(value)) as unknown}
function allowed(config:ResourceConfig,session:Session,write=false){return (write?config.writeRoles:config.readRoles)?.includes(session.role)??true}
function population(config:ResourceConfig):PopulateOptions[]{return (config.populate||[]).map(item=>typeof item==="string"?{path:item}:item)}

export async function listResource(resource:string,session:Session,params:URLSearchParams){
  await connectDatabase();const config=configs[resource];if(!config||!allowed(config,session))throw Object.assign(new Error("Resource not found or forbidden."),{status:403});
  const filter=await scopeFilter(resource,session);const query=params.get("q")?.trim();if(query&&config.search.length)filter.$or=config.search.map(field=>({[field]:{$regex:query,$options:"i"}}));
  if(params.get("status"))filter.status=params.get("status");const page=Math.max(1,Number(params.get("page")||1));const limit=Math.min(100,Math.max(1,Number(params.get("limit")||25)));
  let mongoQuery=config.model.find(filter).sort({createdAt:-1}).skip((page-1)*limit).limit(limit);for(const option of population(config))mongoQuery=mongoQuery.populate(option);
  const [data,total]=await Promise.all([mongoQuery.lean(),config.model.countDocuments(filter)]);return {data:serialize(data),meta:{page,limit,total,pages:Math.ceil(total/limit)}};
}

export async function createResource(resource:string,session:Session,input:RecordShape,request:Request){
  await connectDatabase();const config=configs[resource];if(!config||!allowed(config,session,true))throw Object.assign(new Error("You cannot create this resource."),{status:403});let payload={...input};
  if(resource==="tenants"&&session.role==="tenant")throw Object.assign(new Error("A manager must create and connect tenant profiles."),{status:403});
  if(resource==="tenants"){const existingUser=payload.existingUser;if(existingUser)payload.user=existingUser;else{const name=String(payload.tenantName||"").trim(),email=String(payload.tenantEmail||"").trim().toLowerCase(),phone=String(payload.tenantPhone||"").trim(),password=String(payload.temporaryPassword||"");if(!name||!email||password.length<8)throw Object.assign(new Error("Enter the tenant's full name, email and a temporary password of at least 8 characters."),{status:400});let tenantUser=await User.findOne({email});if(!tenantUser)tenantUser=await User.create({name,email,phone,passwordHash:await hashPassword(password),role:"tenant",status:"active"});else if(tenantUser.role!=="tenant")throw Object.assign(new Error("That email belongs to a non-tenant account."),{status:409});payload.user=tenantUser._id;}for(const field of ["existingUser","tenantName","tenantEmail","tenantPhone","temporaryPassword"])delete payload[field];}
  if(resource==="users"&&payload.role==="super_admin")throw Object.assign(new Error("Super-administrator accounts cannot be created through the API."),{status:403});
  if(resource==="users"&&["admin","property_manager"].includes(String(payload.role))&&session.role!=="super_admin")throw Object.assign(new Error("Only the super administrator can create management accounts."),{status:403});
  if(resource==="users"){if(typeof payload.password!=="string"||payload.password.length<8)throw Object.assign(new Error("A password of at least 8 characters is required."),{status:400});payload={...payload,passwordHash:await hashPassword(payload.password),password:undefined};}
  if(resource==="maintenance"||resource==="issues"){const tenant=await tenantFor(session);if(session.role==="tenant"){if(!tenant)throw Object.assign(new Error("Tenant profile is not configured."),{status:400});payload.tenant=tenant._id;payload.unit=tenant.unit;}payload[resource==="maintenance"?"requestNumber":"issueNumber"]=`${resource==="maintenance"?"MR":"IS"}-${Date.now().toString().slice(-8)}`;}
  if(resource==="leases"){
    const tenantId=String(payload.tenant||""),unitId=String(payload.unit||"");
    const [tenant,unit,tenantLease,unitLease]=await Promise.all([Tenant.findById(tenantId).lean(),Unit.findById(unitId).populate("property").lean(),Lease.exists({tenant:tenantId,status:{$in:["draft","active","renewed"]}}),Lease.exists({unit:unitId,status:{$in:["draft","active","renewed"]}})]);
    if(!tenant||!unit)throw Object.assign(new Error("Choose an eligible tenant and available rental unit."),{status:400});
    if(tenantLease)throw Object.assign(new Error("This tenant already has a current lease workflow."),{status:409});
    if(unitLease||unit.status!=="vacant")throw Object.assign(new Error("This unit is no longer available for a new lease."),{status:409});
    const propertyId=String((unit.property as RecordShape)?._id||unit.property);
    if(payload.property&&String(payload.property)!==propertyId)throw Object.assign(new Error("The selected unit does not belong to that property."),{status:400});
    if(new Date(String(payload.endDate))<=new Date(String(payload.startDate)))throw Object.assign(new Error("The lease end date must be after the start date."),{status:400});
    payload.property=propertyId;payload.monthlyRent=payload.monthlyRent||unit.monthlyRent;payload.deposit=payload.deposit??unit.deposit;
  }
  if(resource==="properties"&&!payload.code)payload.code=`PR-${Date.now().toString().slice(-6)}`;
  if(resource==="reports"){const start=new Date(String(payload.periodStart||new Date(new Date().getFullYear(),new Date().getMonth(),1)));const end=new Date(String(payload.periodEnd||new Date()));const generated=await buildReport(String(payload.type||"custom"),start,end);payload={...payload,periodStart:start,periodEnd:end,...generated};}
  if(resource==="notifications"){
    const direct=payload.user?String(payload.user):null,unitId=payload.unit?String(payload.unit):null,propertyId=payload.residence?String(payload.residence):null;
    let userIds:string[]=[];
    if(unitId){const tenants=await Tenant.find({unit:unitId,status:"active"}).select("user").lean();userIds=tenants.map(tenant=>String(tenant.user));}
    else if(propertyId){const unitIds=await Unit.find({property:propertyId}).distinct("_id");const tenants=await Tenant.find({unit:{$in:unitIds},status:"active"}).select("user").lean();userIds=tenants.map(tenant=>String(tenant.user));}
    else if(direct)userIds=[direct];
    else if(payload.audience==="all_residents")userIds=(await User.find({role:"tenant",status:"active"}).select("_id").lean()).map(user=>String(user._id));
    userIds=[...new Set(userIds)];if(!userIds.length)throw Object.assign(new Error("Choose a recipient, residence, unit or all residents."),{status:400});
    const channels=Array.isArray(payload.channels)?payload.channels:[String(payload.channels||"in_app")];
    const created=await Promise.all(userIds.map(userId=>notifyUser({userId,title:String(payload.title||"Notification"),message:String(payload.message||""),type:String(payload.type||"general"),channels,metadata:{audience:payload.audience||"targeted",residence:propertyId,unit:unitId,sentBy:session.userId}})));
    await writeAudit({actor:session.userId,action:"create",entityType:"notifications",entityId:String(created[0]._id),description:`Sent notification to ${created.length} recipient${created.length===1?"":"s"}`,after:{recipients:created.length,title:payload.title},request});
    return serialize({...created[0].toObject(),deliveryCount:created.length});
  }
  payload.createdBy=session.userId;if(resource==="payments")payload.recordedBy=session.userId;if(resource==="documents")payload.uploadedBy=session.userId;if(resource==="reports")payload.generatedBy=session.userId;
  const created=await config.model.create(payload);await applyCreateSideEffects(resource,created as unknown as RecordShape,session);
  await writeAudit({actor:session.userId,action:"create",entityType:resource,entityId:String(created._id),description:`Created ${resource} record`,after:serialize(created),request});return serialize(await created.populate(population(config)));
}

async function applyCreateSideEffects(resource:string,record:RecordShape,session:Session){
  if(resource==="leases"){
    if(record.status==="active")await Unit.findByIdAndUpdate(record.unit,{status:"occupied"});
    const tenant=await Tenant.findByIdAndUpdate(record.tenant,{unit:record.unit,...(record.status==="active"?{status:"active"}:{})},{new:true}).lean();
    if(tenant?.user)await notifyUser({userId:String(tenant.user),title:"Lease agreement added",message:`A ${String(record.status).replaceAll("_"," ")} lease has been added to your resident account.`,type:"lease_expiry",channels:["in_app"],metadata:{leaseId:String(record._id)}});
  }
  if(resource==="payments"&&record.status==="completed"){const receipt=await createReceiptForPayment(record as { _id:unknown;tenant:unknown;amount:number;reference:string;periodMonth:string;method:string;paidAt?:Date},session.userId);const tenant=await Tenant.findById(record.tenant).lean();if(tenant?.user)await notifyUser({userId:String(tenant.user),title:"Payment received",message:`Your payment of ${record.amount} has been recorded. Receipt ${receipt.receiptNumber} is ready.`,type:"general",channels:["in_app"]});}
  if((resource==="maintenance"||resource==="issues")&&session.role==="tenant"){
    const managersToNotify=await User.find({role:{$in:managers},status:"active"}).select("_id").lean();
    await Promise.all(managersToNotify.map(user=>notifyUser({userId:String(user._id),title:resource==="maintenance"?"New maintenance request":"New resident report",message:`${String(record[resource==="maintenance"?"requestNumber":"issueNumber"])}: ${String(record.title)}`,type:resource==="maintenance"?"maintenance":"general",channels:["in_app"],metadata:{resource,id:String(record._id)}})));
  }
}

export async function getResource(resource:string,id:string,session:Session){await connectDatabase();const config=configs[resource];if(!config||!allowed(config,session))throw Object.assign(new Error("Resource unavailable."),{status:403});const filter={...(await scopeFilter(resource,session)),_id:id};let query=config.model.findOne(filter);for(const option of population(config))query=query.populate(option);const data=await query.lean();if(!data)throw Object.assign(new Error("Record not found."),{status:404});return serialize(data)}
export async function updateResource(resource:string,id:string,session:Session,input:RecordShape,request:Request){
  await connectDatabase();const config=configs[resource];if(!config||!allowed(config,session,true))throw Object.assign(new Error("You cannot update this resource."),{status:403});const filter={...(await scopeFilter(resource,session)),_id:id};const before=await config.model.findOne(filter).lean();if(!before)throw Object.assign(new Error("Record not found."),{status:404});
  let safe={...input};delete safe._id;delete safe.passwordHash;
  const submittedRequest=resource==="maintenance"||resource==="issues";
  if(submittedRequest){
    if(!manager(session))throw Object.assign(new Error("Submitted requests cannot be edited. Contact property management if a follow-up is required."),{status:403});
    if(typeof safe.status!=="string"||!safe.status)throw Object.assign(new Error("Select the new request status."),{status:400});
    safe={status:safe.status};
  }else if(session.role==="tenant"){const fields:Record<string,string[]>={tenants:["nationalId","occupation","dateOfBirth","emergencyContact"]};const allowedFields=fields[resource]||[];safe=Object.fromEntries(Object.entries(safe).filter(([key])=>allowedFields.includes(key)));}
  if(resource==="users"&&before.role==="super_admin"&&safe.status&&safe.status!=="active")throw Object.assign(new Error("The bootstrap super-administrator cannot be suspended."),{status:403});
  if(resource==="users"&&session.role!=="super_admin"&&before.role!=="tenant")throw Object.assign(new Error("Only the super administrator can manage administrator accounts."),{status:403});
  if(resource==="users"&&typeof safe.password==="string"){safe.passwordHash=await hashPassword(safe.password);delete safe.password;}
  const updated=await config.model.findOneAndUpdate(filter,{$set:safe},{new:true,runValidators:true}).lean();if(resource==="leases"&&safe.status){const lease=updated as RecordShape;const occupied=["active","renewed"].includes(String(safe.status));if(occupied)await Unit.findByIdAndUpdate(lease.unit,{status:"occupied"});else if(["expired","terminated"].includes(String(safe.status)))await Unit.findByIdAndUpdate(lease.unit,{status:"vacant"});await Tenant.findByIdAndUpdate(lease.tenant,{unit:lease.unit,...(occupied?{status:"active"}:{})});const tenant=await Tenant.findById(lease.tenant).lean();if(tenant?.user)await notifyUser({userId:String(tenant.user),title:"Lease status updated",message:`Your lease status changed to ${String(safe.status).replaceAll("_"," ")}.`,type:"lease_expiry",channels:["in_app"],metadata:{leaseId:id}});}
  if(resource==="maintenance"&&safe.status==="completed")await config.model.findByIdAndUpdate(id,{completedAt:new Date()});
  if(submittedRequest&&safe.status){const tenant=await Tenant.findById((updated as RecordShape).tenant).lean();if(tenant?.user)await notifyUser({userId:String(tenant.user),title:resource==="maintenance"?"Maintenance request updated":"Reported issue updated",message:`Your ${resource==="maintenance"?"maintenance request":"reported issue"} status changed to ${String(safe.status).replaceAll("_"," ")}.`,type:resource==="maintenance"?"maintenance":"general",channels:["in_app"]});}
  await writeAudit({actor:session.userId,action:"update",entityType:resource,entityId:id,description:submittedRequest?`Changed ${resource} status from ${String((before as RecordShape).status)} to ${String(safe.status)}`:`Updated ${resource} record`,before:serialize(before),after:serialize(updated),request});return serialize(updated);
}
export async function deleteResource(resource:string,id:string,session:Session,request:Request){await connectDatabase();const config=configs[resource];if(!config||!manager(session)||resource==="audit-logs")throw Object.assign(new Error("You cannot delete this resource."),{status:403});if(resource==="maintenance"||resource==="issues")throw Object.assign(new Error("Submitted requests are retained as part of the audit history and cannot be deleted."),{status:409});const candidate=await config.model.findById(id).lean() as RecordShape|null;if(!candidate)throw Object.assign(new Error("Record not found."),{status:404});if(resource==="users"&&candidate.role==="super_admin")throw Object.assign(new Error("The bootstrap super-administrator cannot be deleted."),{status:403});if(resource==="properties"&&await Unit.exists({property:id}))throw Object.assign(new Error("Remove or reassign this property's units before deletion."),{status:409});if(resource==="units"&&await Lease.exists({unit:id,status:"active"}))throw Object.assign(new Error("An active lease prevents this unit from being deleted."),{status:409});if(resource==="tenants"&&await Lease.exists({tenant:id,status:"active"}))throw Object.assign(new Error("An active lease prevents this tenant from being deleted."),{status:409});if(resource==="leases"&&candidate.status==="active")throw Object.assign(new Error("Terminate the active lease before deletion."),{status:409});if(resource==="payments"){const receipt=await Receipt.findOneAndDelete({payment:id}).lean() as RecordShape|null;const pdf=receipt?.pdf as RecordShape|undefined;if(pdf?.publicId&&process.env.CLOUDINARY_CLOUD_NAME)await deleteAsset(String(pdf.publicId),"raw");}for(const key of resource==="documents"?["asset"]:resource==="reports"?["asset"]:[]){const asset=candidate[key] as RecordShape|undefined;if(asset?.publicId&&process.env.CLOUDINARY_CLOUD_NAME)await deleteAsset(String(asset.publicId),String(asset.resourceType||"raw") as "image"|"video"|"raw");}await config.model.findByIdAndDelete(id);await writeAudit({actor:session.userId,action:"delete",entityType:resource,entityId:id,description:`Deleted ${resource} record`,before:serialize(candidate),request});return {deleted:true,id};}
