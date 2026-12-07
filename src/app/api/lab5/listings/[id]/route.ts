import { NextResponse } from "next/server";
import { authenticated, failure, publicColumns, readBody } from "@/lib/lab5-server";
import { isUuid, normalizeListing, validatePatchListing } from "@/lib/lab5-validation";
export const runtime = "nodejs";
export async function PATCH(request: Request, context: {params: Promise<{id: string}>}) {
 try {
  const actor = await authenticated(request);
  if (!actor) return failure("Authentication required",401);
  const {id} = await context.params;
  if (!isUuid(id)) return failure("Invalid listing ID",400);
  let body: unknown;
  try {body = normalizeListing(await readBody(request));}
  catch {return failure("Invalid request body",400);}
  if (!validatePatchListing(body)) return failure("Invalid listing fields",400);
  const {data,error} = await actor.client.from("properties").update(body)
   .eq("id",id).eq("owner_id",actor.user.id).in("status",["draft","pending"])
   .select(`${publicColumns},status`).maybeSingle();
  if (error) return failure("Unable to update listing",400);
  if (!data) return failure("Editable listing not found",404);
  return NextResponse.json({listing:data},{headers:{"Cache-Control":"no-store"}});
 } catch {return failure("Unable to update listing",503);}
}
