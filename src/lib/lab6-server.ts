import {demoPropertyIds} from "@/lib/lab6-fixture";
import "server-only";
import {publicClient} from "@/lib/lab5-server";
import {selectSponsor,validZip} from "@/lib/lab6-matching";
import type {Selection} from "@/lib/lab6-matching";
export type DemoProperty = {id:string;address:string;city:string;zip:string;description:string};
const projection = "id,sponsor_id,status,placement,start_at,end_at,primary_zip,coverage_zips,priority,sponsors!inner(id,name,description,website_url,active)";
export async function propertySelection(propertyId:string, now:number = Date.now()): Promise<{
 property:DemoProperty; selection:Selection|null;
}|null> {
 // Deliberately anonymous-scoped even if request carries identity or cookies.
 const db=publicClient();
 const {data:property,error:propertyError}=await db.from("properties")
  .select("id,address,city,zip,description").eq("id",propertyId).eq("status","approved").maybeSingle();
 if(propertyError)throw new Error("Public property query failed");
 if(!property || !validZip(property.zip))return null;
 const clock=new Date(now).toISOString();
 const {data,error}=await db.from("sponsor_campaigns").select(projection)
  .eq("status","approved").eq("placement","property_detail")
  .lte("start_at",clock).gt("end_at",clock).eq("sponsors.active",true)
  .or(`primary_zip.eq.${property.zip},coverage_zips.cs.{${property.zip}}`)
  .order("priority",{ascending:false}).order("id",{ascending:true}).limit(101);
 if(error)throw new Error("Public sponsor query failed");
 const candidates=(data ?? []).map(row=>{
  // PostgREST embeds a to-one sponsor. Defensive array support avoids trusting shape.
  const sponsor=Array.isArray(row.sponsors)?row.sponsors[0]:row.sponsors;
  return {id:row.id,sponsorId:row.sponsor_id,status:row.status,placement:row.placement,
   startAt:row.start_at,endAt:row.end_at,primaryZip:row.primary_zip,
   coverageZips:row.coverage_zips,priority:row.priority,
   sponsor:{active:sponsor?.active,name:sponsor?.name,description:sponsor?.description,href:sponsor?.website_url}};
 });
 return {property,selection:selectSponsor({zip:property.zip,placement:"property_detail",now},candidates)};
}

export async function loadDemoSelections() {
 const now = Date.now();
 return Promise.all(demoPropertyIds.map(id => propertySelection(id, now)));
}
