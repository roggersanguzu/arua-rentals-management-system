import { Schema, model, models } from "mongoose";
import { addressSchema, assetSchema } from "./shared";
const schema = new Schema({ name:{type:String,required:true},code:{type:String,required:true,unique:true,uppercase:true},type:{type:String,default:"residential"},address:addressSchema,description:String,manager:{type:Schema.Types.ObjectId,ref:"User"},amenities:[String],coverImage:assetSchema,status:{type:String,enum:["active","inactive"],default:"active"},createdBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
export const Property=models.Property||model("Property",schema);
