import { Schema, model, models } from "mongoose";

const bookingSchema = new Schema({
  reference:{type:String,required:true,unique:true,index:true},
  trackingCodeHash:{type:String,required:true,select:false},
  property:{type:Schema.Types.ObjectId,ref:"Property",required:true,index:true},
  unit:{type:Schema.Types.ObjectId,ref:"Unit",required:true,index:true},
  applicant:{
    name:{type:String,required:true,trim:true},email:{type:String,required:true,lowercase:true,trim:true},
    phone:{type:String,required:true,trim:true},message:{type:String,maxlength:1500},
  },
  requestedMoveIn:{type:Date,required:true,index:true},requestedMoveOut:{type:Date,required:true,index:true},
  viewingDate:Date,
  status:{type:String,enum:["new","viewing_scheduled","approved","awaiting_payment","confirmed","declined","cancelled","expired"],default:"new",index:true},
  holdExpiresAt:{type:Date,index:true},
  pricing:{currency:{type:String,default:"UGX"},reservationAmount:{type:Number,default:0,min:0},platformFeeRate:{type:Number,default:3,min:0,max:100},platformFeeAmount:{type:Number,default:0,min:0},landlordAmount:{type:Number,default:0,min:0}},
  payment:{status:{type:String,enum:["not_started","pending","paid","failed","refunded"],default:"not_started"},provider:String,reference:String,paidAt:Date},
  contactUnlockedAt:Date,convertedLease:{type:Schema.Types.ObjectId,ref:"Lease"},
  source:{type:String,default:"public_marketplace"},createdBy:{type:Schema.Types.ObjectId,ref:"User"},
},{timestamps:true});
bookingSchema.index({unit:1,requestedMoveIn:1,requestedMoveOut:1,status:1});
export const Booking=models.Booking||model("Booking",bookingSchema);
