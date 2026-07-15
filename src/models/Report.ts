import { Schema, model, models } from "mongoose";
import { assetSchema } from "./shared";
const schema=new Schema({name:{type:String,required:true},type:{type:String,enum:["financial","occupancy","lease_expiry","maintenance","custom"],required:true,index:true},periodStart:Date,periodEnd:Date,filters:Schema.Types.Mixed,summary:Schema.Types.Mixed,asset:assetSchema,generatedBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
export const Report=models.Report||model("Report",schema);
