import { Schema, model, models } from "mongoose";
import { assetSchema } from "./shared";
const schema=new Schema({issueNumber:{type:String,required:true,unique:true,index:true},tenant:{type:Schema.Types.ObjectId,ref:"Tenant",index:true},unit:{type:Schema.Types.ObjectId,ref:"Unit",index:true},kind:{type:String,enum:["lost_item","damage","security","other"],required:true},title:{type:String,required:true},description:{type:String,required:true},status:{type:String,enum:["open","investigating","resolved","closed"],default:"open",index:true},media:[assetSchema],location:String,resolvedAt:Date,createdBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
export const ReportedIssue=models.ReportedIssue||model("ReportedIssue",schema);
