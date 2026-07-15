import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { uploadBuffer } from "@/lib/cloudinary";
import { Receipt } from "@/models/Receipt";

export async function createReceiptForPayment(payment:{_id:unknown;tenant:unknown;amount:number;reference:string;periodMonth:string;method:string;paidAt?:Date},issuedBy:string){
  const existing=await Receipt.findOne({payment:payment._id}); if(existing)return existing;
  const receiptNumber=`ARP-${new Date().getFullYear()}-${String(Date.now()).slice(-8)}`;
  let pdfAsset;
  if(process.env.CLOUDINARY_CLOUD_NAME){
    const pdf=await PDFDocument.create();const page=pdf.addPage([595,842]);const bold=await pdf.embedFont(StandardFonts.HelveticaBold);const regular=await pdf.embedFont(StandardFonts.Helvetica);
    page.drawRectangle({x:0,y:742,width:595,height:100,color:rgb(.12,.23,.54)});page.drawText("ARUA RENTAL",{x:50,y:790,size:24,font:bold,color:rgb(1,1,1)});page.drawText("Official rent receipt",{x:50,y:763,size:12,font:regular,color:rgb(.78,.86,1)});
    page.drawText(`Receipt: ${receiptNumber}`,{x:50,y:690,size:13,font:bold});page.drawText(`Payment reference: ${payment.reference}`,{x:50,y:650,size:11,font:regular});page.drawText(`Rental period: ${payment.periodMonth}`,{x:50,y:625,size:11,font:regular});page.drawText(`Payment method: ${payment.method.replaceAll("_"," ")}`,{x:50,y:600,size:11,font:regular});page.drawText(`Amount received: ${new Intl.NumberFormat("en-UG",{style:"currency",currency:"UGX",maximumFractionDigits:0}).format(payment.amount)}`,{x:50,y:545,size:20,font:bold,color:rgb(.06,.55,.38)});page.drawText("Generated electronically by Arua Rental Property Intelligence.",{x:50,y:90,size:9,font:regular,color:rgb(.35,.4,.48)});
    pdfAsset=await uploadBuffer(Buffer.from(await pdf.save()),{folder:"arua-rental/receipts",resourceType:"raw",publicId:receiptNumber,originalName:`${receiptNumber}.pdf`});
  }
  return Receipt.create({receiptNumber,payment:payment._id,tenant:payment.tenant,amount:payment.amount,pdf:pdfAsset,issuedBy});
}
