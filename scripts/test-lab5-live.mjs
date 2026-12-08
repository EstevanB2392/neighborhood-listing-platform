import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync} from "node:fs";
import {client,localConfig,accounts,ensure,ids,listing} from "./lab5-local.mjs";
const config=localConfig(), users=accounts(), admin=client(config.service), anon=client(config.anon);
const base=process.env.LAB5_TEST_BASE_URL ?? "http://127.0.0.1:3105";
const results=[];
async function check(name,fn){
 try {await fn();results.push({name,passed:true});console.log("PASS:",name);}
 catch {results.push({name,passed:false});console.error("FAIL:",name);}
}
function count(result,n){assert.equal(ensure(result).length,n);}
function denied(result){assert.ok(result.error,"Expected a database denial, not success");}
const tokens={}, actors={};
for(const name of Object.keys(users)){
 const auth=client(config.anon);
 const session=ensure(await auth.auth.signInWithPassword({email:users[name].email,password:users[name].password}));
 tokens[name]=session.session.access_token;
 actors[name]=client(config.anon,tokens[name]);
}
const a=actors.ownerA,b=actors.ownerB,other=actors.other;
async function request(path,method="GET",token,body){
 const response=await fetch(base+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`} : {}),
 ...(body!==undefined?{"Content-Type":"application/json"}: {})},
 ...(body!==undefined?{body:typeof body==="string"?body:JSON.stringify(body)}:{})});
 return {status:response.status,body:await response.json()};
}
await check("RLS enabled on all five exposed tables; service role bypass is explicit",()=>{
 const r=spawnSync("docker",["exec","-i","supabase_db_cis3610-lab5","psql","-U","postgres","-d","postgres","-At","-v","ON_ERROR_STOP=1"],
 {encoding:"utf8",input:`SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname IN ('profiles','properties','sponsors','property_sponsors','inquiries') AND c.relrowsecurity; SELECT rolbypassrls FROM pg_roles WHERE rolname='service_role';`});
 assert.equal(r.status,0);assert.deepEqual(r.stdout.trim().split("\n"),["5","t"]);
});
await check("anonymous sees approved property, not drafts",async()=>{
 count(await anon.from("properties").select("id"),1);
 count(await anon.from("properties").select("id").eq("id",ids.draftA),0);
});
await check("anonymous sees only active sponsors and fully public joins",async()=>{
 count(await anon.from("sponsors").select("id"),1);
 count(await anon.from("property_sponsors").select("property_id,sponsor_id"),1);
});
await check("anonymous cannot read profiles or inquiries or insert inquiries",async()=>{
 denied(await anon.from("profiles").select("id"));denied(await anon.from("inquiries").select("id"));
 denied(await anon.from("inquiries").insert({property_id:ids.approved,sender_id:users.ownerB.id,message:"Fictional denied inquiry."}));
});
await check("owner sees own draft; other owner cannot read or edit it",async()=>{
 count(await a.from("properties").select("id").eq("id",ids.draftA),1);
 count(await b.from("properties").select("id").eq("id",ids.draftA),0);
 count(await b.from("properties").update({price_usd:1}).eq("id",ids.draftA).select("id"),0);
});
await check("owner edits own draft; database updates timestamp",async()=>{
 const before=ensure(await a.from("properties").select("updated_at").eq("id",ids.draftA).single());
 const after=ensure(await a.from("properties").update({price_usd:700000}).eq("id",ids.draftA).select("updated_at").single());
 assert.notEqual(after.updated_at,before.updated_at);
});
await check("owner cannot change approval, ownership, ID or timestamps",async()=>{
 for(const patch of [{status:"approved"},{owner_id:users.ownerB.id},{id:ids.draftB},{created_at:"2000-01-01"},{updated_at:"2000-01-01"}])
  denied(await a.from("properties").update(patch).eq("id",ids.draftA));
});
await check("owner cannot edit approved property or delete a property",async()=>{
 count(await a.from("properties").update({price_usd:1}).eq("id",ids.approved).select("id"),0);
 denied(await a.from("properties").delete().eq("id",ids.draftA));
});
await check("spoofed ownership and preapproved inserts are rejected",async()=>{
 denied(await a.from("properties").insert({...listing,owner_id:users.ownerB.id}));
 denied(await a.from("properties").insert({...listing,owner_id:users.ownerA.id,status:"approved"}));
});
await check("profile self-promotion and profile forgery are denied",async()=>{
 denied(await a.from("profiles").update({role:"admin"}).eq("id",users.ownerA.id));
 denied(await a.from("profiles").insert({id:users.ownerA.id,role:"admin"}));
 count(await a.from("profiles").select("id"),1);
});
await check("sponsor owner edits inactive content; activation and active edits denied",async()=>{
 count(await a.from("sponsors").update({name:"Fictional Revised Home Services"}).eq("id",ids.inactive).select("id"),1);
 denied(await a.from("sponsors").update({active:true}).eq("id",ids.inactive));
 denied(await a.from("sponsors").update({owner_id:users.ownerB.id}).eq("id",ids.inactive));
 count(await a.from("sponsors").update({name:"Forbidden edit"}).eq("id",ids.active).select("id"),0);
 count(await b.from("sponsors").select("id").eq("id",ids.inactive),0);
 denied(await a.from("property_sponsors").insert({property_id:ids.draftB,sponsor_id:ids.inactive}));
});
await check("inquiry sender and property owner can read; unrelated user cannot",async()=>{
 count(await a.from("inquiries").select("id").eq("id",ids.inquiry),1);
 count(await b.from("inquiries").select("id").eq("id",ids.inquiry),1);
 count(await other.from("inquiries").select("id").eq("id",ids.inquiry),0);
});
await check("inquiry insertion requires own sender and approved target",async()=>{
 denied(await b.from("inquiries").insert({property_id:ids.approved,sender_id:users.ownerA.id,message:"Fictional impersonated inquiry."}));
 denied(await b.from("inquiries").insert({property_id:ids.draftA,sender_id:users.ownerB.id,message:"Fictional inquiry to private draft."}));
 const row=ensure(await b.from("inquiries").insert({property_id:ids.approved,sender_id:users.ownerB.id,message:"Fictional permitted inquiry."}).select("id").single());
 ensure(await admin.from("inquiries").delete().eq("id",row.id));
});
await check("NaN, infinities, bad ZIP, negative price and zero area are rejected",async()=>{
 for(const patch of [{price_usd:"NaN"},{price_usd:"Infinity"},{price_usd:"-Infinity"},
  {bathrooms:"NaN"},{bathrooms:"Infinity"},{zip:"ABCDE"},{price_usd:-1},{sqft:0}])
  denied(await admin.from("properties").insert({...listing,...patch,owner_id:users.ownerA.id}));
});
await check("malformed and insecure sponsor URLs are rejected",async()=>{
 for(const website_url of ["http://example.com","https://","https:// not-a-host","https://example.com/a b"])
  denied(await admin.from("sponsors").insert({owner_id:users.ownerA.id,name:"Fictional invalid sponsor",description:"Fictional validation test record.",website_url}));
});
await check("owner deletion is restricted while published content remains",async()=>{
 const result=await admin.from("profiles").delete().eq("id",users.ownerA.id);
 assert.equal(result.error?.code,"23503");
});
await check("GET route explicitly returns public fields and excludes drafts",async()=>{
 const r=await request("/api/lab5/listings");assert.equal(r.status,200);assert.equal(r.body.listings.length,1);
 assert.equal(r.body.listings[0].id,ids.approved);
 for(const field of ["owner_id","created_at","updated_at","status"])assert.equal(field in r.body.listings[0],false);
});
await check("POST rejects missing/invalid authentication and malformed bodies",async()=>{
 assert.equal((await request("/api/lab5/listings","POST",undefined,listing)).status,401);
 assert.equal((await request("/api/lab5/listings","POST","invalid",listing)).status,401);
 assert.equal((await request("/api/lab5/listings","POST",tokens.ownerA,"{")).status,400);
 for(const patch of [{owner_id:users.ownerB.id},{status:"approved"},{price_usd:"10"},{zip:"bad"},{role:"admin"}])
  assert.equal((await request("/api/lab5/listings","POST",tokens.ownerA,{...listing,...patch})).status,400);
});
let createdId;
await check("POST persists own draft; PATCH edits own draft only",async()=>{
 const r=await request("/api/lab5/listings","POST",tokens.ownerA,listing);
 assert.equal(r.status,201);createdId=r.body.listing.id;assert.equal(r.body.listing.status,"draft");
 const persisted=ensure(await admin.from("properties").select("owner_id").eq("id",createdId).single());
 assert.equal(persisted.owner_id,users.ownerA.id);
 assert.equal((await request(`/api/lab5/listings/${createdId}`,"PATCH",tokens.ownerA,{price_usd:123456})).status,200);
 assert.equal((await request(`/api/lab5/listings/${createdId}`,"PATCH",tokens.ownerB,{price_usd:1})).status,404);
 assert.equal((await request(`/api/lab5/listings/${ids.approved}`,"PATCH",tokens.ownerA,{price_usd:1})).status,404);
 assert.equal((await request(`/api/lab5/listings/${createdId}`,"PATCH",tokens.ownerA,{status:"approved"})).status,400);
});
await check("admin approval requires verified token AND stored admin role",async()=>{
 assert.ok(createdId);
 const path=`/api/lab5/admin/listings/${createdId}`;
 assert.equal((await request(path,"PATCH",undefined,{status:"approved"})).status,401);
 assert.equal((await request(path,"PATCH",tokens.ownerA,{status:"approved"})).status,403);
 assert.equal((await request(path,"PATCH",tokens.admin,{status:"approved",role:"admin"})).status,400);
 assert.equal((await request(path,"PATCH",tokens.admin,{status:"approved"})).status,200);
 count(await anon.from("properties").select("id").eq("id",createdId),1);
});
if(createdId)ensure(await admin.from("properties").delete().eq("id",createdId));
await check("service role can see private rows and administer approvals",async()=>{
 count(await admin.from("properties").select("id"),3);
 ensure(await admin.from("sponsors").update({active:true}).eq("id",ids.inactive));
 ensure(await admin.from("sponsors").update({active:false}).eq("id",ids.inactive));
});
await check("GET returns empty array when no listings are approved",async()=>{
 try{
  ensure(await admin.from("properties").update({status:"draft"}).eq("id",ids.approved));
  const r=await request("/api/lab5/listings");assert.equal(r.status,200);assert.deepEqual(r.body,{listings:[]});
 }finally{ensure(await admin.from("properties").update({status:"approved"}).eq("id",ids.approved));}
});
mkdirSync("docs/evidence/lab5",{recursive:true});
writeFileSync("docs/evidence/lab5/live-results.json",JSON.stringify({passed:results.every(r=>r.passed),
 checkedAt:new Date().toISOString(),environment:"Dedicated local Supabase, real Auth tokens and PostgREST; production Next server",results},null,2)+"\n");
if(results.some(r=>!r.passed))process.exitCode=1;
