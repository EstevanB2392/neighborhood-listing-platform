import {NextResponse} from "next/server";
import {failure} from "@/lib/lab5-server";
import {isUuid} from "@/lib/lab5-validation";
import {propertySelection} from "@/lib/lab6-server";
import {safeDestination} from "@/lib/lab6-matching";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 const params=new URL(request.url).searchParams;
 const propertyId=params.get("propertyId"),campaignId=params.get("campaignId");
 if(params.size!==2 || !propertyId || !campaignId || !isUuid(propertyId) || !isUuid(campaignId) ||
  [...params.keys()].some(k=>!["propertyId","campaignId"].includes(k)))return failure("Invalid sponsor link",400);
 try{
  const match=await propertySelection(propertyId,Date.now());
  if(!match?.selection || match.selection.campaignId!==campaignId)return failure("Sponsor link is no longer available",410);
  const destination=safeDestination(match.selection.href);
  if(!destination)return failure("Sponsor link is no longer available",410);
  const response=NextResponse.redirect(destination,302);
  response.headers.set("Cache-Control","no-store");
  response.headers.set("Referrer-Policy","no-referrer");
  return response;
 }catch{return failure("Sponsor link is temporarily unavailable",503);}
}
