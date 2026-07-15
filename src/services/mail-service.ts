import nodemailer from "nodemailer";

export async function sendMail(input:{to:string;subject:string;html:string}){
  if(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASSWORD){const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:Number(process.env.SMTP_PORT)===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}});await transporter.sendMail({from:process.env.MAIL_FROM||process.env.SMTP_USER,to:input.to,subject:input.subject,html:input.html});return {sent:true,provider:"smtp"};}
  if(process.env.RESEND_API_KEY){const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.MAIL_FROM||"Arua Rental <onboarding@resend.dev>",to:[input.to],subject:input.subject,html:input.html})});if(!response.ok)throw new Error("Email provider rejected the message.");return {sent:true,provider:"resend"};}
  return {sent:false,reason:"No email provider is configured"};
}
