import { Schema, model, models } from "mongoose";
const schema=new Schema({user:{type:Schema.Types.ObjectId,ref:"User",required:true,index:true},title:{type:String,required:true},message:{type:String,required:true},type:{type:String,enum:["rent_reminder","overdue","lease_expiry","maintenance","account","general"],default:"general",index:true},channels:[{type:String,enum:["in_app","email","sms"]}],readAt:Date,sentAt:Date,metadata:Schema.Types.Mixed},{timestamps:true});
export const Notification=models.Notification||model("Notification",schema);
