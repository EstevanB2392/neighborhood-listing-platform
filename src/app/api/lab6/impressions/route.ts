import {failure,readBody,serviceClient} from "@/lib/lab5-server";
import {isUuid} from "@/lib/lab5-validation";
import {propertySelection} from "@/lib/lab6-server";
export const runtime="nodejs";
export async function POST(request:Request){
 let body:unknown;
 try{body=await readBody(request);}catch{return failure("Invalid impression",400);}
 if(!body || typeof body!=="object" || Array.isArray(body))return failure("Invalid impression",400);
 const row=body as Record<string,unknown>;
 if(Object.keys(row).sort().join(",")!=="campaignId,propertyId" ||
 typeof row.propertyId!=="string" || typeof row.campaignId!=="string" ||
 !isUuid(row.propertyId) || !isUuid(row.campaignId))return failure("Invalid impression",400);
 try{
  const match=await propertySelection(row.propertyId,Date.now());
  if(!match?.selection || match.selection.campaignId!==row.campaignId)return failure("Placement is no longer available",410);
  // No caller identity, IP, headers, submitted timestamps, full URL or referrer stored.
  const {error}=await serviceClient().from("sponsor_impressions").insert({
   sponsor_id:match.selection.sponsorId,placement:"property_detail",page_context:"property_detail",
  });
  if(error)return failure("Unable to record impression",503);
  return new Response(null,{status:204,headers:{"Cache-Control":"no-store"}});
 }catch{return failure("Unable to record impression",503);}
}
