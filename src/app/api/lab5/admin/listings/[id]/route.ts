import { NextResponse } from "next/server";
import { authenticated, failure, publicColumns, readBody, serviceClient } from "@/lib/lab5-server";
import { isUuid, validateApproval } from "@/lib/lab5-validation";
export const runtime = "nodejs";
export async function PATCH(request: Request, context: {params: Promise<{id: string}>}) {
 try {
  const actor = await authenticated(request);
  if (!actor) return failure("Authentication required",401);
  const {data:profile,error:profileError} = await actor.client.from("profiles")
   .select("role").eq("id",actor.user.id).maybeSingle();
  if (profileError || profile?.role !== "admin") return failure("Administrator access required",403);
  const {id} = await context.params;
  if (!isUuid(id)) return failure("Invalid listing ID",400);
  let body: unknown;
  try {body = await readBody(request);} catch {return failure("Invalid request body",400);}
  if (!validateApproval(body)) return failure("Invalid approval request",400);
  // Elevated credentials are read only after authentication and stored-role authorization.
  const {data,error} = await serviceClient().from("properties").update({status:"approved"})
   .eq("id",id).select(`${publicColumns},status`).maybeSingle();
  if (error) return failure("Unable to approve listing",400);
  if (!data) return failure("Listing not found",404);
  return NextResponse.json({listing:data},{headers:{"Cache-Control":"no-store"}});
 } catch {return failure("Unable to approve listing",503);}
}
