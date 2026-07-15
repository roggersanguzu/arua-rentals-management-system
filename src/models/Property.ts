import { Schema, model, models } from "mongoose";
import { addressSchema, assetSchema } from "./shared";
const taxProfileSchema = new Schema({
  ownerType:{type:String,enum:["individual","partnership","company","trust"],default:"individual"},
  tin:String,accountingYearStart:{type:String,default:"07-01"},
  individualThreshold:{type:Number,default:2820000,min:0},individualRate:{type:Number,default:12,min:0,max:100},
  organizationRate:{type:Number,default:30,min:0,max:100},organizationExpenseCap:{type:Number,default:50,min:0,max:100},
}, { _id:false });
const schema = new Schema({ name:{type:String,required:true},code:{type:String,required:true,unique:true,uppercase:true},type:{type:String,default:"residential"},address:addressSchema,description:String,manager:{type:Schema.Types.ObjectId,ref:"User"},amenities:[String],coverImage:assetSchema,status:{type:String,enum:["active","inactive"],default:"active"},verified:{type:Boolean,default:false,index:true},taxProfile:{type:taxProfileSchema,default:()=>({})},createdBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
export const Property=models.Property||model("Property",schema);
