import { Schema, model, models } from "mongoose";
import { assetSchema } from "./shared";
const schema=new Schema({title:{type:String,required:true},category:{type:String,enum:["lease","identity","legal","property","payment","other"],default:"other",index:true},ownerType:{type:String,enum:["property","unit","tenant","lease","payment","user"]},ownerId:{type:Schema.Types.ObjectId,index:true},asset:{type:assetSchema,required:true},expiresAt:Date,visibility:{type:String,enum:["admin","tenant","both"],default:"admin"},uploadedBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
export const Document=models.Document||model("Document",schema);
