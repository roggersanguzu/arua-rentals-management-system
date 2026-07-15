import { Notification } from "@/models/Notification";
import { User } from "@/models/User";
import { sendMail } from "./mail-service";

export async function notifyUser(input:{userId:string;title:string;message:string;type?:string;channels?:string[];metadata?:unknown}){
  const channels=input.channels||["in_app"];
  const notification=await Notification.create({user:input.userId,title:input.title,message:input.message,type:input.type||"general",channels,sentAt:new Date(),metadata:input.metadata});
  if(channels.includes("email")){const user=await User.findById(input.userId).lean();if(user?.email) await sendMail({to:user.email,subject:input.title,html:`<p>${input.message}</p>`});}
  return notification;
}
