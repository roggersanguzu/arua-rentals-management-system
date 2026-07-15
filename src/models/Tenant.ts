import { Schema, model, models } from "mongoose";
const schema=new Schema({user:{type:Schema.Types.ObjectId,ref:"User",required:true,unique:true},unit:{type:Schema.Types.ObjectId,ref:"Unit",index:true},nationalId:String,dateOfBirth:Date,occupation:String,emergencyContact:{name:String,phone:String,relationship:String},moveInDate:Date,status:{type:String,enum:["applicant","active","former"],default:"active",index:true},createdBy:{type:Schema.Types.ObjectId,ref:"User"}},{timestamps:true});
export const Tenant=models.Tenant||model("Tenant",schema);
