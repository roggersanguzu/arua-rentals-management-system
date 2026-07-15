import { Schema, model, models } from "mongoose";
import { assetSchema } from "./shared";
const schema=new Schema({receiptNumber:{type:String,required:true,unique:true,index:true},payment:{type:Schema.Types.ObjectId,ref:"Payment",required:true,unique:true},tenant:{type:Schema.Types.ObjectId,ref:"Tenant",required:true,index:true},amount:{type:Number,required:true},issuedAt:{type:Date,default:Date.now},pdf:assetSchema,issuedBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
export const Receipt=models.Receipt||model("Receipt",schema);
