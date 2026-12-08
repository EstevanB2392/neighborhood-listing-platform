import test from "node:test";
import assert from "node:assert/strict";
import {selectSponsor,safeDestination,instant,validZip} from "../src/lib/lab6-matching.ts";
const now=Date.parse("2026-12-08T12:00:00Z");
const context={zip:"90026",placement:"property_detail",now};
const candidate={id:"cmp-2",sponsorId:"sponsor-1",status:"approved",placement:"property_detail",
 startAt:"2026-12-01T00:00:00Z",endAt:"2027-01-01T00:00:00Z",primaryZip:"90026",coverageZips:["90027"],priority:10,
 sponsor:{active:true,name:"Fictional Market",description:"Fictional classroom sponsor only.",href:"https://example.com/sponsors/market"}};
const copy=(patch={})=>({...structuredClone(candidate),...patch});
test("exact ZIP and configured nearby coverage are explicit match modes",()=>{
 assert.equal(selectSponsor(context,[candidate]).match,"exact");
 assert.equal(selectSponsor({...context,zip:"90027"},[candidate]).match,"coverage");
 assert.equal(selectSponsor({...context,zip:"90028"},[candidate]),null);
});
test("start inclusive, end exclusive; empty/reversed windows fail closed",()=>{
 assert.ok(selectSponsor({...context,now:Date.parse(candidate.startAt)},[candidate]));
 assert.equal(selectSponsor({...context,now:Date.parse(candidate.startAt)-1},[candidate]),null);
 assert.ok(selectSponsor({...context,now:Date.parse(candidate.endAt)-1},[candidate]));
 assert.equal(selectSponsor({...context,now:Date.parse(candidate.endAt)},[candidate]),null);
 for(const patch of [{startAt:candidate.endAt},{endAt:candidate.startAt},{startAt:null},{endAt:"bad"}])
  assert.equal(selectSponsor(context,[copy(patch)]),null);
});
test("UTC offsets normalize to the same instant; impossible dates are rejected",()=>{
 assert.equal(instant("2026-12-08T13:00:00+01:00"),now);
 for(const s of ["2026-02-30T00:00:00Z","2025-02-29T00:00:00Z","2026-12-08",null,"infinity"])
  assert.equal(instant(s),null);
 assert.notEqual(instant("2024-02-29T00:00:00Z"),null);
});
test("strict ZIP syntax, no trimming, substring matching or numeric proximity",()=>{
 for(const zip of ["90026-1234"," 90026","90026 ",90026,"abcde","９００２６",null,""])
  assert.equal(selectSponsor({...context,zip},[candidate]),null);
 assert.equal(validZip("00000"),true); // syntax is not geographic validation
 assert.equal(selectSponsor({...context,zip:"00000"},[candidate]),null);
});
test("empty or malformed data and caller-identifying context fail closed",()=>{
 for(const rows of [[],null,{},[null,{},false]])assert.equal(selectSponsor(context,rows),null);
 for(const c of [null,{...context,userId:"ignored?"},{...context,now:NaN},{...context,now:Infinity},{...context,now:1e30}])
  assert.equal(selectSponsor(c,[candidate]),null);
 assert.equal(selectSponsor(context,[copy({coverageZips:[]})]).match,"exact");
});
test("unapproved, paused, inactive, future, expired and wrong placement excluded",()=>{
 for(const patch of [{status:"draft"},{status:"paused"},{placement:"listing_sidebar"},
  {sponsor:{...candidate.sponsor,active:false}}, {sponsor:{...candidate.sponsor,active:"true"}},
  {startAt:"2026-12-09T00:00:00Z"},{endAt:"2026-12-07T00:00:00Z"}])
  assert.equal(selectSponsor(context,[copy(patch)]),null);
});
test("priority and code-unit ID order are deterministic without mutating input",()=>{
 const rows=[copy({id:"cmp-2"}),copy({id:"cmp-10"}),copy({id:"cmp-1",priority:9})];
 const snapshot=structuredClone(rows);
 for(const order of [rows,[...rows].reverse(),[rows[1],rows[0],rows[2]]])
  assert.equal(selectSponsor(context,order).campaignId,"cmp-10");
 assert.deepEqual(rows,snapshot);
 assert.equal(selectSponsor(context,[copy({id:"cmp_a"}),copy({id:"cmp-a"})]).campaignId,"cmp-a");
});
test("duplicate campaign IDs fail the whole set closed, independent of input order",()=>{
 const duplicate=copy({sponsor:{...candidate.sponsor,name:"Shadow Sponsor"}});
 for(const rows of [[candidate,duplicate],[duplicate,candidate]])assert.equal(selectSponsor(context,rows),null);
});
test("invalid coverage lists and priorities are excluded",()=>{
 for(const patch of [{coverageZips:["90027","90027"]},{coverageZips:[90027]},
  {coverageZips:["9002"]},{priority:NaN},{priority:1.5},{priority:-1},{priority:101}])
  assert.equal(selectSponsor(context,[copy(patch)]),null);
});
test("unsafe URL variants are excluded from selection",()=>{
 for(const href of ["http://example.com","https://user:pass@example.com/x","https://evil.com?next=example.com",
 "https://example.com:8443/x","javascript:alert(1)","https://sub.example.com","https://example.com.evil.com",
 "//example.com","https://example.com./","https://example.com/a b","https://example.com/\n",null]){
  assert.equal(safeDestination(href),null);
  assert.equal(selectSponsor(context,[copy({sponsor:{...candidate.sponsor,href}})]),null);
 }
});
test("HTTPS default 443 normalizes safely; approved stored queries are retained",()=>{
 assert.equal(safeDestination("https://example.com:443/offer?ref=cis3610"),"https://example.com/offer?ref=cis3610");
 assert.equal(safeDestination("https://EXAMPLE.COM/offer"),"https://example.com/offer");
});
test("invalid highest-priority row cannot hide a valid lower row",()=>{
 const bad=copy({id:"cmp-0",priority:100,sponsor:{...candidate.sponsor,href:"https://evil.com"}});
 assert.equal(selectSponsor(context,[bad,candidate]).campaignId,candidate.id);
});
test("public output excludes private notes, campaign internals and extra fields",()=>{
 const selected=selectSponsor(context,[{...candidate,internal_review_notes:"Do not publish",secret:"Do not publish"}]);
 assert.deepEqual(Object.keys(selected).sort(),["campaignId","description","href","match","name","sponsorId"].sort());
 assert.equal(JSON.stringify(selected).includes("Do not publish"),false);
});
test("candidate cap fails closed instead of selecting a partial oversized fixture",()=>{
 assert.equal(selectSponsor(context,Array.from({length:101},(_,i)=>copy({id:`cmp-${i}`}))),null);
});
