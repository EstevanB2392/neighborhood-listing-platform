import {NextResponse} from "next/server";
import {failure} from "@/lib/lab5-server";
import {isUuid} from "@/lib/lab5-validation";
import {propertySelection} from "@/lib/lab6-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 const params=new URL(request.url).searchParams;
 const id=params.get("propertyId");
 if(params.size!==1 || !id || !isUuid(id))return failure("Invalid property request",400);
 try{
  const match=await propertySelection(id);
  if(!match)return failure("Property not found",404);
  return NextResponse.json(match,{headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
 }catch{return failure("Sponsor information is temporarily unavailable",503);}
}
