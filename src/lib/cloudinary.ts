import { v2 as cloudinary } from "cloudinary";

function configureCloudinary(){
  const {CLOUDINARY_CLOUD_NAME:cloud_name,CLOUDINARY_API_KEY:api_key,CLOUDINARY_API_SECRET:api_secret}=process.env;
  if(!cloud_name||!api_key||!api_secret) throw new Error("Cloudinary credentials are not configured.");
  cloudinary.config({cloud_name,api_key,api_secret,secure:true});
}

export type StoredAsset={url:string;publicId:string;resourceType:"image"|"video"|"raw";format?:string;bytes?:number;width?:number;height?:number;duration?:number;originalName?:string};
export async function uploadBuffer(buffer:Buffer,options:{folder:string;resourceType?:"image"|"video"|"raw"|"auto";publicId?:string;originalName?:string}):Promise<StoredAsset>{
  configureCloudinary();
  const result=await new Promise<Record<string,unknown>>((resolve,reject)=>{const stream=cloudinary.uploader.upload_stream({folder:options.folder,resource_type:options.resourceType||"auto",public_id:options.publicId,use_filename:true,unique_filename:true},(error,result)=>error?reject(error):resolve(result as unknown as Record<string,unknown>));stream.end(buffer)});
  return {url:String(result.secure_url),publicId:String(result.public_id),resourceType:(result.resource_type||"raw") as StoredAsset["resourceType"],format:result.format as string,bytes:result.bytes as number,width:result.width as number,height:result.height as number,duration:result.duration as number,originalName:options.originalName};
}
export async function deleteAsset(publicId:string,resourceType:"image"|"video"|"raw"="image"){configureCloudinary();return cloudinary.uploader.destroy(publicId,{resource_type:resourceType});}
