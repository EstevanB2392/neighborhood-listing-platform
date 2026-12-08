import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync} from "node:fs";
import {client,localConfig,accounts,ensure,ids as lab5ids} from "./lab5-local.mjs";
import {demoPropertyIds as props,demoSponsorIds as sponsors,demoCampaignIds as campaigns} from "../src/lib/lab6-fixture.ts";
const config=localConfig(),admin=client(config.service),anon=client(config.anon),results=[];
const base="http://127.0.0.1:3107";
const auth=client(config.anon),user=accounts().ownerA;
const session=ensure(await auth.auth.signInWithPassword({email:user.email,password:user.password}));
const owner=client(config.anon,session.session.access_token);
async function check(name,fn){
 try{await fn();results.push({name,passed:true});console.log("PASS:",name);}
 catch(error){results.push({name,passed:false});console.error("FAIL:",name,error.code ?? "assertion/request failed");}
}
function denied(result){assert.ok(result.error);}
const matchUrl=id=>`/api/lab6/match?propertyId=${id}`;
const clickUrl=(propertyId=props[0],campaignId=campaigns[0])=>`/api/lab6/click?propertyId=${propertyId}&campaignId=${campaignId}`;
async function get(path,headers){
 const response=await fetch(base+path,{redirect:"manual",headers});
 return {status:response.status,headers:response.headers,body:response.status===302?null:await response.json()};
}
async function impression(body){
 return fetch(base+"/api/lab6/impressions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
}
async function countEvents(){const r=await admin.from("sponsor_impressions").select("sponsor_id",{count:"exact",head:true});ensure(r);return r.count;}
await check("three properties give exact, explicit coverage and house fallback",async()=>{
 const outcomes=[];
 for(const id of props){const r=await get(matchUrl(id));assert.equal(r.status,200);outcomes.push(r.body.selection);}
 assert.equal(outcomes[0].match,"exact");assert.equal(outcomes[1].match,"coverage");assert.equal(outcomes[2],null);
 assert.equal(outcomes[0].campaignId,campaigns[0]);assert.equal(outcomes[1].campaignId,campaigns[0]);
});
await check("repeated calls and irrelevant identity headers do not change selection",async()=>{
 const a=await get(matchUrl(props[0]));
 const b=await get(matchUrl(props[0]),{Authorization:`Bearer ${session.session.access_token}`,Cookie:"fakeProfile=anything"});
 assert.deepEqual(a.body,b.body);
 for(let i=0;i<3;i++)assert.deepEqual((await get(matchUrl(props[0]))).body.selection,a.body.selection);
});
await check("unapproved property and malformed context requests are rejected",async()=>{
 assert.equal((await get(matchUrl(lab5ids.draftA))).status,404);
 for(const query of ["propertyId=bad",`propertyId=${props[0]}&zip=90026`,`propertyId=${props[0]}&userId=anything`,
 `propertyId=${props[0]}&propertyId=${props[1]}`])assert.equal((await get("/api/lab6/match?"+query)).status,400);
});
await check("public campaign RLS hides draft, inactive, expired and future records",async()=>{
 const rows=ensure(await anon.from("sponsor_campaigns").select("id"));
 for(const i of [2,3,4,5])assert.equal(rows.some(r=>r.id===campaigns[i]),false);
 assert.ok(rows.some(r=>r.id===campaigns[0]));
});
await check("private notes denied at the column layer for anonymous and authenticated users",async()=>{
 for(const db of [anon,owner]){
  denied(await db.from("sponsor_campaigns").select("*"));
  denied(await db.from("sponsor_campaigns").select("internal_review_notes"));
  denied(await db.from("sponsor_campaigns").update({priority:100}).eq("id",campaigns[0]));
 }
 const r=await get(matchUrl(props[0]));const json=JSON.stringify(r.body);
 assert.equal(json.includes("internal_review_notes"),false);assert.equal(json.includes("Private synthetic"),false);
 assert.deepEqual(Object.keys(r.body.selection).sort(),["campaignId","description","href","match","name","sponsorId"].sort());
});
await check("valid click uses only stored approved URL and no-store/referrer protections",async()=>{
 const r=await get(clickUrl());assert.equal(r.status,302);
 assert.equal(r.headers.get("location"),"https://example.com/sponsors/lab6-1");
 assert.equal(r.headers.get("cache-control"),"no-store");assert.equal(r.headers.get("referrer-policy"),"no-referrer");
});
await check("click rejects arbitrary destinations, extra/duplicate parameters and unselected IDs",async()=>{
 for(const suffix of ["&url=https://evil.com","&next=https://evil.com",`&campaignId=${campaigns[1]}`])
  assert.equal((await get(clickUrl()+suffix)).status,400);
 assert.equal((await get(clickUrl(props[0],campaigns[1]))).status,410);
 assert.equal((await get(clickUrl(props[2],campaigns[0]))).status,410);
 assert.equal((await get(clickUrl(lab5ids.draftA,campaigns[0]))).status,410);
});
await check("stale clicks are rejected after expiry or pause",async()=>{
 try{
  for(const patch of [{end_at:"2021-01-01T00:00:00Z"},{status:"paused"}]){
   ensure(await admin.from("sponsor_campaigns").update(patch).eq("id",campaigns[0]));
   assert.equal((await get(clickUrl())).status,410);
   ensure(await admin.from("sponsor_campaigns").update({status:"approved",end_at:"2099-01-01T00:00:00Z"}).eq("id",campaigns[0]));
  }
 }finally{ensure(await admin.from("sponsor_campaigns").update({status:"approved",end_at:"2099-01-01T00:00:00Z"}).eq("id",campaigns[0]));}
});
await check("sponsor deactivation invalidates existing click and impression eligibility",async()=>{
 try{
  ensure(await admin.from("sponsors").update({active:false}).eq("id",sponsors[0]));
  assert.equal((await get(clickUrl())).status,410);
  assert.equal((await impression({propertyId:props[0],campaignId:campaigns[0]})).status,410);
 }finally{ensure(await admin.from("sponsors").update({active:true}).eq("id",sponsors[0]));}
});
await check("stored but unallowlisted HTTPS hostname never becomes a paid redirect",async()=>{
 try{
  ensure(await admin.from("sponsors").update({website_url:"https://evil.com/unapproved"}).eq("id",sponsors[0]));
  assert.equal((await get(clickUrl())).status,410);
  assert.equal((await get(matchUrl(props[0]))).body.selection.campaignId,campaigns[1]);
 }finally{ensure(await admin.from("sponsors").update({website_url:"https://example.com/sponsors/lab6-1"}).eq("id",sponsors[0]));}
});
await check("database rejects malformed ZIP lists, duplicate coverage and reversed windows",async()=>{
 const baseRow=ensure(await admin.from("sponsor_campaigns").select("*").eq("id",campaigns[0]).single());
 delete baseRow.id;
 for(const patch of [{primary_zip:"ABCDE"},{coverage_zips:["9002"]},{coverage_zips:["90027","90027"]},
  {coverage_zips:[null]},{start_at:"2099-01-01T00:00:00Z"},{priority:-1}]){
  const r=await admin.from("sponsor_campaigns").insert({...baseRow,...patch});assert.equal(r.error?.code,"23514");
 }
});
await check("impressions reject sensitive/extra fields and stale/no-match contexts",async()=>{
 const before=await countEvents(),valid={propertyId:props[0],campaignId:campaigns[0]};
 for(const extra of [{ip:"not-stored"},{userId:"not-stored"},{referer:"not-stored"},{userAgent:"not-stored"},
  {pathname:"/private?q=not-stored"},{timestamp:"2000-01-01"}])assert.equal((await impression({...valid,...extra})).status,400);
 assert.equal((await impression({propertyId:props[2],campaignId:campaigns[0]})).status,410);
 assert.equal(await countEvents(),before);
});
await check("valid impression stores only sponsor, placement, database timestamp and coarse page context",async()=>{
 const before=await countEvents();
 const r=await impression({propertyId:props[0],campaignId:campaigns[0]});assert.equal(r.status,204);
 assert.equal(await countEvents(),before+1);
 const event=ensure(await admin.from("sponsor_impressions").select("*").order("created_at",{ascending:false}).limit(1).single());
 assert.deepEqual(Object.keys(event).sort(),["sponsor_id","placement","created_at","page_context"].sort());
 assert.equal(event.sponsor_id,sponsors[0]);assert.equal(event.placement,"property_detail");
 assert.equal(event.page_context,"property_detail");assert.ok(Number.isFinite(Date.parse(event.created_at)));
});
await check("anonymous and owner roles cannot read or directly insert impressions",async()=>{
 for(const db of [anon,owner]){
  denied(await db.from("sponsor_impressions").select("*"));
  denied(await db.from("sponsor_impressions").insert({sponsor_id:sponsors[0],placement:"property_detail",page_context:"property_detail"}));
 }
 const r=spawnSync("docker",["exec","-i","supabase_db_cis3610-lab5","psql","-U","postgres","-d","postgres","-qAt","-v","ON_ERROR_STOP=1"],
 {encoding:"utf8",input:"SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname IN ('sponsor_campaigns','sponsor_impressions') AND c.relrowsecurity;"});
 assert.equal(r.status,0);assert.equal(r.stdout.trim(),"2");
});
await check("rendered page includes adjacent Sponsored disclosures and community fallback",async()=>{
 const response=await fetch(base+"/lab6");assert.equal(response.status,200);
 const html=await response.text();
 assert.ok(html.includes("Sponsored"));assert.ok(html.includes("Community message"));
 assert.ok(html.includes("Fictional Neighborhood Market"));
 assert.equal(html.includes("Private synthetic review note"),false);
});
mkdirSync("docs/evidence/lab6",{recursive:true});
writeFileSync("docs/evidence/lab6/live-results.json",JSON.stringify({checkedAt:new Date().toISOString(),
 passed:results.every(r=>r.passed),environment:"Real local Supabase Auth/PostgREST, RLS and Next production routes",results},null,2)+"\n");
if(results.some(r=>!r.passed))process.exitCode=1;
