import {client,localConfig,accounts,ensure,listing} from "./lab5-local.mjs";
import {demoPropertyIds as properties,demoSponsorIds as sponsors,demoCampaignIds as campaigns} from "../src/lib/lab6-fixture.ts";
const admin=client(localConfig().service),owner=accounts().ownerA.id;
ensure(await admin.from("properties").upsert(properties.map((id,i)=>({...listing,id,owner_id:owner,status:"approved",
 address:["100 Fictional Echo Way","200 Fictional Griffith Way","300 Fictional Arroyo Way"][i],
 city:i===2?"Pasadena":"Los Angeles",zip:["90026","90027","91101"][i],
 description:"Fictional sponsor-matching demonstration. No actual property is offered for sale."}))));
ensure(await admin.from("sponsors").upsert(sponsors.map((id,i)=>({id,owner_id:owner,
 name:["Fictional Neighborhood Market","Fictional Community Books","Fictional Inactive Partner"][i],
 description:"Synthetic classroom sponsor. This is not a real commercial endorsement.",
 website_url:`https://example.com/sponsors/lab6-${i+1}`,active:i!==2}))));
const base={sponsor_id:sponsors[0],status:"approved",placement:"property_detail",
 start_at:"2020-01-01T00:00:00Z",end_at:"2099-01-01T00:00:00Z",primary_zip:"90026",
 coverage_zips:["90027"],priority:10,internal_review_notes:"Private synthetic review note; must never reach public responses."};
ensure(await admin.from("sponsor_campaigns").upsert([
 {...base,id:campaigns[0]},
 {...base,id:campaigns[1],sponsor_id:sponsors[1]},
 {...base,id:campaigns[2],status:"draft",priority:99},
 {...base,id:campaigns[3],sponsor_id:sponsors[2],priority:99},
 {...base,id:campaigns[4],start_at:"2000-01-01T00:00:00Z",end_at:"2001-01-01T00:00:00Z",priority:99},
 {...base,id:campaigns[5],start_at:"2098-01-01T00:00:00Z",priority:99},
 {...base,id:campaigns[6],placement:"listing_sidebar",priority:99},
]));
console.log("PASS: three fictional properties, three sponsors and seven campaign boundary cases seeded.");
