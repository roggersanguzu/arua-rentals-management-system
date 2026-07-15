/* Mongoose lean documents are intentionally normalized at this service boundary. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createHash, randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { z } from "zod";
import { connectDatabase } from "@/lib/db";
import { AvailabilityBlock, Booking, Lease, Unit } from "@/models";

const DAY=24*60*60*1000;
const blockingBookingStatuses=["approved","awaiting_payment","confirmed"];
const blockingLeaseStatuses=["draft","active","renewed"];

type Plain=Record<string,any>;
type Conflict={kind:"lease"|"booking"|"block";start:Date;end:Date;status:string};

function serialize<T>(value:T):T{return JSON.parse(JSON.stringify(value)) as T}
function dateAtStart(value:string|Date){const date=new Date(value);date.setHours(0,0,0,0);return date}
function dateAtEnd(value:string|Date){const date=new Date(value);date.setHours(23,59,59,999);return date}
async function conflictsForUnits(unitIds:unknown[],start:Date,end:Date){
  if(!unitIds.length)return new Map<string,Conflict[]>();
  const ids=unitIds.map(id=>new Types.ObjectId(String(id)));
  const [leases,bookings,blocks]=await Promise.all([
    Lease.find({unit:{$in:ids},status:{$in:blockingLeaseStatuses},startDate:{$lt:end},endDate:{$gt:start}}).select("unit startDate endDate status").lean(),
    Booking.find({unit:{$in:ids},status:{$in:blockingBookingStatuses},requestedMoveIn:{$lt:end},requestedMoveOut:{$gt:start},$or:[{status:"confirmed"},{holdExpiresAt:{$gt:new Date()}}]}).select("unit requestedMoveIn requestedMoveOut status").lean(),
    AvailabilityBlock.find({unit:{$in:ids},status:{$in:["scheduled","active"]},startDate:{$lt:end},endDate:{$gt:start}}).select("unit startDate endDate status kind").lean(),
  ]);
  const map=new Map<string,Conflict[]>();
  const add=(unit:unknown,conflict:Conflict)=>{const key=String(unit);map.set(key,[...(map.get(key)||[]),conflict])};
  leases.forEach((item:any)=>add(item.unit,{kind:"lease",start:item.startDate,end:item.endDate,status:item.status}));
  bookings.forEach((item:any)=>add(item.unit,{kind:"booking",start:item.requestedMoveIn,end:item.requestedMoveOut,status:item.status}));
  blocks.forEach((item:any)=>add(item.unit,{kind:"block",start:item.startDate,end:item.endDate,status:item.kind}));
  return map;
}

function derivedStatus(conflicts:Conflict[],start:Date){
  const active=conflicts.find(item=>item.start<=start&&item.end>=start);
  if(!active)return "available";
  if(active.kind==="block")return active.status==="maintenance"||active.status==="renovation"?active.status:"unavailable";
  return active.kind==="booking"||active.status==="draft"?"booked":"occupied";
}

function nextAvailable(conflicts:Conflict[],start:Date){
  let cursor=new Date(start);
  for(let pass=0;pass<conflicts.length+1;pass++){
    const active=conflicts.filter(item=>item.start<=cursor&&item.end>=cursor).sort((a,b)=>b.end.valueOf()-a.end.valueOf())[0];
    if(!active)break;cursor=new Date(active.end.valueOf()+DAY);
  }
  return cursor;
}

export async function listMarketplaceUnits(params:URLSearchParams){
  await connectDatabase();
  const start=dateAtStart(params.get("moveIn")||new Date());
  const end=dateAtEnd(params.get("moveOut")||new Date(start.valueOf()+365*DAY));
  if(end<=start)throw Object.assign(new Error("Move-out must be after move-in."),{status:400});
  const filter:Plain={listingStatus:"published"};
  const bedrooms=Number(params.get("bedrooms")||0),minRent=Number(params.get("minRent")||0),maxRent=Number(params.get("maxRent")||0);
  if(bedrooms)filter.bedrooms={$gte:bedrooms};if(minRent||maxRent)filter.monthlyRent={...(minRent?{$gte:minRent}:{}),...(maxRent?{$lte:maxRent}:{})};
  for(const feature of ["kitchen","power","water","fenced","security","furnished","parking"])if(params.get(feature)==="true")filter[`features.${feature}`]=true;
  const units=await Unit.find(filter).populate({path:"property",match:{status:"active"},select:"name address coverImage verified description"}).sort({monthlyRent:1}).limit(200).lean() as Plain[];
  const location=(params.get("location")||"").trim().toLowerCase();
  const candidates=units.filter(unit=>unit.property&&(!location||[unit.property.name,unit.property.address?.city,unit.property.address?.district,unit.property.address?.line1].some(value=>String(value||"").toLowerCase().includes(location))));
  const conflictMap=await conflictsForUnits(candidates.map(unit=>unit._id),start,end);
  const availabilityOnly=params.get("available")!=="false";
  const data=candidates.map(unit=>{const conflicts=conflictMap.get(String(unit._id))||[];const available=conflicts.length===0;return {...unit,availability:{available,status:derivedStatus(conflicts,start),requestedFrom:start,requestedTo:end,nextAvailable:nextAvailable(conflicts,start)}}}).filter(unit=>!availabilityOnly||unit.availability.available);
  return {data:serialize(data),meta:{total:data.length,currency:"UGX",requestedFrom:start,requestedTo:end}};
}

export async function getMarketplaceUnit(id:string){
  await connectDatabase();
  if(!Types.ObjectId.isValid(id))throw Object.assign(new Error("Rental not found."),{status:404});
  const unit=await Unit.findOne({_id:id,listingStatus:"published"}).populate({path:"property",match:{status:"active"},select:"name address coverImage verified description manager",populate:{path:"manager",select:"name"}}).lean() as Plain|null;
  if(!unit?.property)throw Object.assign(new Error("Rental not found."),{status:404});
  const start=dateAtStart(new Date()),end=dateAtEnd(new Date(Date.now()+548*DAY));
  const conflicts=(await conflictsForUnits([unit._id],start,end)).get(String(unit._id))||[];
  return serialize({...unit,availability:{status:derivedStatus(conflicts,start),nextAvailable:nextAvailable(conflicts,start),calendar:conflicts.map(item=>({kind:item.kind,start:item.start,end:item.end,status:item.status}))},manager:{name:unit.property.manager?.name||"Verified property team",contactProtected:true}});
}

const bookingInput=z.object({unitId:z.string().min(1),name:z.string().trim().min(2).max(100),email:z.string().email(),phone:z.string().trim().min(7).max(30),requestedMoveIn:z.coerce.date(),requestedMoveOut:z.coerce.date(),viewingDate:z.coerce.date().optional(),message:z.string().trim().max(1500).optional(),website:z.string().max(0).optional()});
export async function createMarketplaceBooking(input:unknown){
  const value=bookingInput.parse(input);if(value.requestedMoveOut<=value.requestedMoveIn)throw Object.assign(new Error("Move-out must be after move-in."),{status:400});if(value.requestedMoveIn<dateAtStart(new Date()))throw Object.assign(new Error("Move-in cannot be in the past."),{status:400});
  await connectDatabase();const unit=await Unit.findOne({_id:value.unitId,listingStatus:"published"}).populate("property").lean() as Plain|null;if(!unit?.property||unit.property.status!=="active")throw Object.assign(new Error("This rental is no longer accepting requests."),{status:404});
  const recent=await Booking.exists({unit:value.unitId,"applicant.email":value.email.toLowerCase(),createdAt:{$gt:new Date(Date.now()-15*60*1000)},status:{$nin:["declined","cancelled","expired"]}});if(recent)throw Object.assign(new Error("A recent request for this unit already exists. Use its private reference to track progress."),{status:429});
  const conflicts=(await conflictsForUnits([unit._id],value.requestedMoveIn,value.requestedMoveOut)).get(String(unit._id))||[];if(conflicts.length)throw Object.assign(new Error(`This unit is not free for those dates. The next opening is ${nextAvailable(conflicts,value.requestedMoveIn).toLocaleDateString("en-UG")}.`),{status:409});
  const trackingCode=randomBytes(6).toString("hex").toUpperCase(),reference=`BK-${Date.now().toString().slice(-8)}-${randomBytes(2).toString("hex").toUpperCase()}`;const reservationAmount=Math.max(Number(unit.deposit||0),Number(unit.monthlyRent||0));const rate=Number(process.env.PLATFORM_FEE_PERCENT||3);const platformFeeAmount=Math.round(reservationAmount*rate/100);
  const created=await Booking.create({reference,trackingCodeHash:createHash("sha256").update(trackingCode).digest("hex"),property:unit.property._id,unit:unit._id,applicant:{name:value.name,email:value.email.toLowerCase(),phone:value.phone,message:value.message},requestedMoveIn:value.requestedMoveIn,requestedMoveOut:value.requestedMoveOut,viewingDate:value.viewingDate,pricing:{reservationAmount,platformFeeRate:rate,platformFeeAmount,landlordAmount:reservationAmount-platformFeeAmount}});
  return {reference:created.reference,trackingCode,status:created.status,message:"Your request is recorded. Keep the reference and private tracking code to follow it."};
}

export async function trackMarketplaceBooking(input:unknown){
  const value=z.object({reference:z.string().trim().min(5),trackingCode:z.string().trim().min(6)}).parse(input);await connectDatabase();const booking=await Booking.findOne({reference:value.reference.toUpperCase()}).select("+trackingCodeHash").populate("unit","unitNumber headline").populate({path:"property",select:"name manager",populate:{path:"manager",select:"name email phone"}}).lean() as Plain|null;
  const supplied=createHash("sha256").update(value.trackingCode.toUpperCase()).digest("hex");if(!booking||booking.trackingCodeHash!==supplied)throw Object.assign(new Error("Reference or tracking code is incorrect."),{status:404});
  const unlocked=Boolean(booking.contactUnlockedAt&&booking.payment?.status==="paid");const manager=booking.property?.manager;
  return serialize({reference:booking.reference,status:booking.status,paymentStatus:booking.payment?.status,requestedMoveIn:booking.requestedMoveIn,requestedMoveOut:booking.requestedMoveOut,unit:booking.unit,property:{name:booking.property?.name},pricing:booking.pricing,holdExpiresAt:booking.holdExpiresAt,contact:unlocked?{name:manager?.name,email:manager?.email,phone:manager?.phone}:null,contactMessage:unlocked?"Contact unlocked after verified in-platform payment.":"Manager contact remains protected until the in-platform reservation is verified."});
}

export { conflictsForUnits };
