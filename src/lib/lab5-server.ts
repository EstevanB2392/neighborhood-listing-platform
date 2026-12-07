import "server-only";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const publicColumns = "id,address,city,state,zip,price_usd,bedrooms,bathrooms,sqft,description";
const options = {auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false}};
export function publicClient(token?: string) {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_ANON_KEY;
 if (!url || !key) throw new Error("Database configuration unavailable");
 return createClient(url,key,{
  ...options,
  ...(token ? {global: {headers: {Authorization: `Bearer ${token}`}}} : {}),
 });
}
export function serviceClient() {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
 if (!url || !key) throw new Error("Database configuration unavailable");
 // A separate client prevents user session headers replacing the elevated credentials.
 return createClient(url,key,options);
}
export function failure(message: string, status: number) {
 return NextResponse.json({error: message},{status,headers: {"Cache-Control": "no-store"}});
}
export async function authenticated(request: Request) {
 const header = request.headers.get("authorization");
 const match = header?.match(/^Bearer ([^\s]+)$/i);
 if (!match) return null;
 const client = publicClient(match[1]);
 const {data,error} = await client.auth.getUser(match[1]);
 if (error || !data.user) return null;
 return {client,user: data.user};
}
export async function readBody(request: Request): Promise<unknown> {
 // Bound the actual stream, rather than trusting Content-Length.
 const reader = request.body?.getReader();
 if (!reader) throw new Error("Invalid request body");
 const chunks: Uint8Array[] = [];
 let size = 0;
 while (true) {
  const {done,value} = await reader.read();
  if (done) break;
  size += value.byteLength;
  if (size > 16384) {await reader.cancel(); throw new Error("Request too large");}
  chunks.push(value);
 }
 const bytes = new Uint8Array(size);
 let offset = 0;
 for (const chunk of chunks) {bytes.set(chunk,offset); offset += chunk.length;}
 return JSON.parse(new TextDecoder().decode(bytes));
}
