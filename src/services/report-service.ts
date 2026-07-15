import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { uploadBuffer } from "@/lib/cloudinary";
import { Lease, MaintenanceRequest, Payment, Tenant, Unit } from "@/models";

export async function buildReport(type:string,start:Date,end:Date){
  const summary:Record<string,unknown>={periodStart:start,periodEnd:end};
  if(type==="financial"||type==="custom"){const payments=await Payment.aggregate([{$match:{status:"completed",paidAt:{$gte:start,$lte:end}}},{$group:{_id:"$method",amount:{$sum:"$amount"},count:{$sum:1}}}]);summary.payments=payments;summary.totalRevenue=payments.reduce((sum,row)=>sum+row.amount,0);}
  if(type==="occupancy"||type==="custom"){const units=await Unit.aggregate([{$group:{_id:"$status",count:{$sum:1}}}]);summary.units=units;summary.activeTenants=await Tenant.countDocuments({status:"active"});}
  if(type==="lease_expiry"||type==="custom")summary.expiringLeases=await Lease.find({status:"active",endDate:{$gte:start,$lte:end}}).select("tenant unit endDate monthlyRent").lean();
  if(type==="maintenance"||type==="custom")summary.maintenance=await MaintenanceRequest.aggregate([{$match:{createdAt:{$gte:start,$lte:end}}},{$group:{_id:"$status",count:{$sum:1}}}]);
  let asset;
  if(process.env.CLOUDINARY_CLOUD_NAME){
    const pdf=await PDFDocument.create();
    const page=pdf.addPage([595,842]);
    const bold=await pdf.embedFont(StandardFonts.HelveticaBold);
    const regular=await pdf.embedFont(StandardFonts.Helvetica);
    page.drawRectangle({x:0,y:745,width:595,height:97,color:rgb(.12,.23,.54)});
    page.drawText("ARUA RENTAL PORTFOLIO REPORT",{x:45,y:790,size:18,font:bold,color:rgb(1,1,1)});
    page.drawText(type.replaceAll("_"," ").toUpperCase(),{x:45,y:765,size:10,font:regular,color:rgb(.75,.84,1)});
    page.drawText(`${start.toLocaleDateString()} to ${end.toLocaleDateString()}`,{x:45,y:700,size:12,font:bold});
    const text=JSON.stringify(summary,null,2).slice(0,2500);
    let y=665;
    for(const line of text.split("\n")){if(y<70)break;page.drawText(line.slice(0,90),{x:45,y,size:8,font:regular,color:rgb(.2,.25,.32)});y-=11;}
    const bytes=Buffer.from(await pdf.save());
    asset=await uploadBuffer(bytes,{folder:"arua-rental/reports",resourceType:"raw",publicId:`report-${Date.now()}`,originalName:`${type}-report.pdf`});
  }
  return {summary,asset};
}
