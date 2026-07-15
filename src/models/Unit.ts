import { Schema, model, models } from "mongoose";
import { assetSchema } from "./shared";

const featureSchema = new Schema({
  kitchen: { type: Boolean, default: false },
  power: { type: Boolean, default: false },
  water: { type: Boolean, default: false },
  fenced: { type: Boolean, default: false },
  security: { type: Boolean, default: false },
  furnished: { type: Boolean, default: false },
  parking: { type: Boolean, default: false },
}, { _id: false });

const schema=new Schema({
  property:{type:Schema.Types.ObjectId,ref:"Property",required:true,index:true},
  unitNumber:{type:String,required:true,trim:true},type:{type:String,default:"apartment"},
  bedrooms:{type:Number,default:1,min:0},bathrooms:{type:Number,default:1,min:0},
  monthlyRent:{type:Number,required:true,min:0},deposit:{type:Number,default:0,min:0},
  status:{type:String,enum:["vacant","booked","occupied","maintenance"],default:"vacant",index:true},
  listingStatus:{type:String,enum:["draft","published","paused"],default:"draft",index:true},
  headline:{type:String,trim:true,maxlength:120},description:{type:String,maxlength:3000},
  images:[assetSchema],virtualTour:assetSchema,tourEmbedUrl:String,
  features:{type:featureSchema,default:()=>({})},amenities:[String],
  minimumStayMonths:{type:Number,default:1,min:1,max:120},
  createdBy:{type:Schema.Types.ObjectId,ref:"User"}
},{timestamps:true});
schema.index({property:1,unitNumber:1},{unique:true}); export const Unit=models.Unit||model("Unit",schema);
