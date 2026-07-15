import { Schema, model, models } from "mongoose";
import { assetSchema } from "./shared";
const schema=new Schema({property:{type:Schema.Types.ObjectId,ref:"Property",required:true,index:true},unitNumber:{type:String,required:true,trim:true},type:{type:String,default:"apartment"},bedrooms:{type:Number,default:1,min:0},bathrooms:{type:Number,default:1,min:0},monthlyRent:{type:Number,required:true,min:0},deposit:{type:Number,default:0,min:0},status:{type:String,enum:["vacant","occupied","maintenance"],default:"vacant",index:true},images:[assetSchema],amenities:[String],createdBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
schema.index({property:1,unitNumber:1},{unique:true}); export const Unit=models.Unit||model("Unit",schema);
