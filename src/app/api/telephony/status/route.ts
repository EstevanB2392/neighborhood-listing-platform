import {handleWebhook} from "@/lib/lab9/handler.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(request:Request){return handleWebhook(request,"status");}
export async function GET(){return Response.json({error:"Method not allowed"},{status:405,headers:{Allow:"POST","Cache-Control":"no-store"}});}
export const PUT=GET;
export const PATCH=GET;
export const DELETE=GET;
export const HEAD=GET;
export const OPTIONS=GET;
