import { loadEnvFile } from "node:process";
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
try {loadEnvFile(".env.local");} catch {}
export function localConfig() {
 const url = process.env.SUPABASE_URL;
 if (!url || !["127.0.0.1","localhost"].includes(new URL(url).hostname)) {
  throw new Error("Lab 5 automation requires a loopback-only local Supabase URL");
 }
 if (!process.env.SUPABASE_ANON_KEY || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Run local setup first");
 return {url,anon:process.env.SUPABASE_ANON_KEY,service:process.env.SUPABASE_SERVICE_ROLE_KEY};
}
export function client(key,token) {
 const {url} = localConfig();
 return createClient(url,key,{
  auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
  ...(token ? {global:{headers:{Authorization:`Bearer ${token}`}}} : {}),
 });
}
export function accounts() {return JSON.parse(readFileSync(".lab5-local.json","utf8"));}
export function ensure(result) {
 if (result.error) throw new Error(`Local database operation failed (${result.error.code ?? result.status ?? "unknown"})`);
 return result.data;
}
export const ids = {
 approved:"50000000-0000-4000-8000-000000000001",
 draftA:"50000000-0000-4000-8000-000000000002",
 draftB:"50000000-0000-4000-8000-000000000003",
 active:"51000000-0000-4000-8000-000000000001",
 inactive:"51000000-0000-4000-8000-000000000002",
 inquiry:"52000000-0000-4000-8000-000000000001",
};
export const listing = {
 address:"100 Fictional Maple Lane",city:"Los Angeles",state:"CA",zip:"90026",
 price_usd:725000,bedrooms:3,bathrooms:2,sqft:1400,
 description:"Fictional classroom listing with no actual property offered for sale.",
};
