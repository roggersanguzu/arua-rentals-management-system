import { Schema, model, models } from "mongoose";
const schema=new Schema({property:{type:Schema.Types.ObjectId,ref:"Property",required:true,index:true},unit:{type:Schema.Types.ObjectId,ref:"Unit",required:true,index:true},startDate:{type:Date,required:true,index:true},endDate:{type:Date,required:true,index:true},kind:{type:String,enum:["maintenance","renovation","owner_hold","inspection","other"],default:"maintenance"},reason:{type:String,required:true},status:{type:String,enum:["scheduled","active","cancelled","completed"],default:"scheduled",index:true},createdBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
schema.index({unit:1,startDate:1,endDate:1});
export const AvailabilityBlock=models.AvailabilityBlock||model("AvailabilityBlock",schema);
