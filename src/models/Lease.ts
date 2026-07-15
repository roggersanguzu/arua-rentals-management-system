import { Schema, model, models } from "mongoose";
import { assetSchema } from "./shared";
const schema=new Schema({tenant:{type:Schema.Types.ObjectId,ref:"Tenant",required:true,index:true},property:{type:Schema.Types.ObjectId,ref:"Property",required:true,index:true},unit:{type:Schema.Types.ObjectId,ref:"Unit",required:true,index:true},startDate:{type:Date,required:true},endDate:{type:Date,required:true,index:true},monthlyRent:{type:Number,required:true,min:0},deposit:{type:Number,default:0},status:{type:String,enum:["draft","active","expired","terminated","renewed"],default:"draft",index:true},document:assetSchema,terms:String,createdBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
export const Lease=models.Lease||model("Lease",schema);
