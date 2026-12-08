import { NextResponse } from "next/server";
import { authenticated, failure, publicClient, publicColumns, readBody } from "@/lib/lab5-server";
import { normalizeListing, validateCreateListing } from "@/lib/lab5-validation";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
 try {
  const {data,error} = await publicClient().from("properties").select(publicColumns)
   .eq("status","approved").order("address").limit(50);
  if (error) return failure("Unable to load listings",503);
  return NextResponse.json({listings:data ?? []},{headers:{"Cache-Control":"no-store"}});
 } catch {return failure("Unable to load listings",503);}
}
export async function POST(request: Request) {
 try {
  const actor = await authenticated(request);
  if (!actor) return failure("Authentication required",401);
  let body: unknown;
  try {body = normalizeListing(await readBody(request));}
  catch {return failure("Invalid request body",400);}
  if (!validateCreateListing(body)) return failure("Invalid listing fields",400);
  const {data,error} = await actor.client.from("properties").insert({...body,owner_id:actor.user.id})
   .select(`${publicColumns},status`).single();
  if (error) return failure("Unable to create listing",400);
  return NextResponse.json({listing:data},{status:201,headers:{"Cache-Control":"no-store"}});
 } catch {return failure("Unable to create listing",503);}
}
