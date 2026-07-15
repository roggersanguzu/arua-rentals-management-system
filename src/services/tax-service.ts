/* Mongoose lean documents are normalized into the report contract below. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types } from "mongoose";
import { connectDatabase } from "@/lib/db";
import { Payment, Property, RenovationExpense, Unit } from "@/models";

type Plain=Record<string,any>;
const money=(value:number)=>Math.round(Math.max(0,value));

export async function buildRentalTaxReadiness(params:URLSearchParams){
  await connectDatabase();
  const now=new Date(),year=Number(params.get("year")||now.getFullYear());
  const periodStart=new Date(`${year}-07-01T00:00:00.000Z`),periodEnd=new Date(`${year+1}-06-30T23:59:59.999Z`);
  const propertyId=params.get("property");
  if(propertyId&&!Types.ObjectId.isValid(propertyId))throw Object.assign(new Error("Invalid property."),{status:400});
  const propertyFilter=propertyId?{_id:propertyId}:{status:"active"};
  const properties=await Property.find(propertyFilter).select("name code taxProfile").lean() as Plain[];
  const propertyIds=properties.map(property=>property._id),units=await Unit.find({property:{$in:propertyIds}}).select("property").lean() as Plain[],unitIds=units.map(unit=>unit._id);
  const [payments,expenses]=await Promise.all([
    Payment.find({unit:{$in:unitIds},status:"completed",paidAt:{$gte:periodStart,$lte:periodEnd}}).select("unit amount paidAt reference periodMonth").sort({paidAt:1}).lean() as Promise<Plain[]>,
    RenovationExpense.find({property:{$in:propertyIds},status:"paid",incurredAt:{$gte:periodStart,$lte:periodEnd}}).select("property amount taxTreatment category reference title incurredAt evidence").sort({incurredAt:1}).lean() as Promise<Plain[]>,
  ]);
  const unitProperty=new Map(units.map(unit=>[String(unit._id),String(unit.property)]));
  const monthly=new Map<string,number>();payments.forEach(payment=>{const key=String(payment.periodMonth||new Date(payment.paidAt).toISOString().slice(0,7));monthly.set(key,(monthly.get(key)||0)+Number(payment.amount||0))});
  const grossFor=(propertyId:unknown)=>payments.filter(payment=>unitProperty.get(String(payment.unit))===String(propertyId)).reduce((sum,payment)=>sum+Number(payment.amount||0),0);
  const taxpayerKey=(property:Plain)=>String(property.taxProfile?.tin||property._id);
  const individualGroupGross=new Map<string,number>();properties.forEach(property=>{if(["individual","partnership"].includes(property.taxProfile?.ownerType||"individual")){const key=taxpayerKey(property);individualGroupGross.set(key,(individualGroupGross.get(key)||0)+grossFor(property._id))}});
  const rows=properties.map(property=>{
    const gross=grossFor(property._id);
    const propertyExpenses=expenses.filter(expense=>String(expense.property)===String(property._id));
    const recordedExpenses=propertyExpenses.reduce((sum,expense)=>sum+Number(expense.amount||0),0);
    const potentiallyDeductible=propertyExpenses.filter(expense=>expense.taxTreatment==="revenue_expense").reduce((sum,expense)=>sum+Number(expense.amount||0),0);
    const profile=property.taxProfile||{},ownerType=profile.ownerType||"individual";
    const individual=["individual","partnership"].includes(ownerType);
    const threshold=Number(profile.individualThreshold??2820000),rate=Number(individual?profile.individualRate??12:profile.organizationRate??30),expenseCapRate=Number(profile.organizationExpenseCap??50);
    const allowableExpense=individual?0:Math.min(potentiallyDeductible,gross*expenseCapRate/100);
    const groupGross=individual?individualGroupGross.get(taxpayerKey(property))||gross:gross;
    const groupChargeable=individual?Math.max(0,groupGross-threshold):0;
    const chargeable=individual?(groupGross?groupChargeable*(gross/groupGross):0):Math.max(0,gross-allowableExpense);
    return {propertyId:String(property._id),property:property.name,code:property.code,ownerType,grossIncome:money(gross),recordedExpenses:money(recordedExpenses),potentiallyDeductible:money(potentiallyDeductible),allowableExpenseEstimate:money(allowableExpense),threshold:individual?threshold:0,rate,chargeableIncome:money(chargeable),estimatedTax:money(chargeable*rate/100),needsReview:propertyExpenses.filter(expense=>expense.taxTreatment==="review_required").length};
  });
  return {data:{period:{label:`${year}/${String(year+1).slice(-2)}`,start:periodStart,end:periodEnd},summary:{grossIncome:rows.reduce((sum,row)=>sum+row.grossIncome,0),recordedExpenses:rows.reduce((sum,row)=>sum+row.recordedExpenses,0),estimatedTax:rows.reduce((sum,row)=>sum+row.estimatedTax,0),payments:payments.length,costRecords:expenses.length},properties:rows,monthly:[...monthly.entries()].sort().map(([month,amount])=>({month,amount})),evidenceCoverage:{withEvidence:expenses.filter(expense=>Array.isArray(expense.evidence)&&expense.evidence.length).length,total:expenses.length},assumptions:["Cash-basis estimate uses completed rent payments recorded in the platform.","Properties with the same TIN are consolidated when applying the individual or partnership threshold; a missing TIN is treated as a separate taxpayer profile.","Individual and partnership estimates do not deduct renovation or operating costs.","Organisation expenses are included only when classified as revenue expense and are capped at the configured percentage.","Final treatment, credits, VAT and withholding tax require review against the taxpayer's actual URA position."]}};
}
