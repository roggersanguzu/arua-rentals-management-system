import { Schema, model, models } from "mongoose";
const schema=new Schema({actor:{type:Schema.Types.ObjectId,ref:"User",index:true},action:{type:String,required:true,index:true},entityType:{type:String,required:true,index:true},entityId:{type:Schema.Types.ObjectId,index:true},description:String,before:Schema.Types.Mixed,after:Schema.Types.Mixed,ip:String,userAgent:String},{timestamps:true});
schema.index({createdAt:-1}); export const AuditLog=models.AuditLog||model("AuditLog",schema);
