import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { uploadBuffer } from "@/lib/cloudinary";
import { connectDatabase } from "@/lib/db";
import { Document } from "@/models/Document";
import { writeAudit } from "@/services/audit-service";

const MAX_BYTES=50*1024*1024;
export async function POST(request:Request){try{const session=await requireApiSession();if(isApiError(session))return session;const form=await request.formData();const file=form.get("file");if(!(file instanceof File))return NextResponse.json({message:"A file is required."},{status:400});if(file.size>MAX_BYTES)return NextResponse.json({message:"Files must not exceed 50 MB."},{status:413});const allowed=/^(image|video)\//.test(file.type)||["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type);if(!allowed)return NextResponse.json({message:"Unsupported file type."},{status:415});
  const asset=await uploadBuffer(Buffer.from(await file.arrayBuffer()),{folder:`arua-rental/${String(form.get("category")||"uploads")}`,resourceType:file.type==="application/pdf"?"raw":"auto",originalName:file.name});await connectDatabase();let document=null;if(form.get("saveDocument")!=="false")document=await Document.create({title:String(form.get("title")||file.name),category:String(form.get("category")||"other"),ownerType:form.get("ownerType")||undefined,ownerId:form.get("ownerId")||undefined,visibility:form.get("visibility")||"admin",asset,uploadedBy:session.userId});await writeAudit({actor:session.userId,action:"upload",entityType:"asset",entityId:document?String(document._id):undefined,description:`Uploaded ${file.name}`,after:asset,request});return NextResponse.json({data:{asset,document}},{status:201});
}catch(error){return NextResponse.json({message:error instanceof Error?error.message:"Upload failed."},{status:500})}}
