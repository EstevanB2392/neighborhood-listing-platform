import { randomBytes } from "node:crypto";
import { existsSync,readFileSync,writeFileSync,chmodSync } from "node:fs";
import { client,localConfig,ensure,ids,listing } from "./lab5-local.mjs";
const {service} = localConfig();
const admin = client(service);
let saved = existsSync(".lab5-local.json") ? JSON.parse(readFileSync(".lab5-local.json","utf8")) : {};
// Fixed synthetic email namespace, random per-local-install passwords never committed.
const users = ensure(await admin.auth.admin.listUsers({page:1,perPage:1000})).users;
for (const name of ["ownerA","ownerB","other","admin"]) {
 const email = `cis3610-lab5-${name.toLowerCase()}@example.com`;
 const password = saved[name]?.password ?? randomBytes(24).toString("base64url");
 const existing = users.find(u => u.email === email);
 const user = existing
  ? ensure(await admin.auth.admin.updateUserById(existing.id,{password,email_confirm:true})).user
  : ensure(await admin.auth.admin.createUser({email,password,email_confirm:true})).user;
 saved[name]={id:user.id,email,password};
 ensure(await admin.from("profiles").upsert({id:user.id,role:name === "admin" ? "admin" : "owner"}));
 // Persist incrementally so an interrupted seed can be resumed.
 writeFileSync(".lab5-local.json",JSON.stringify(saved,null,2),{mode:0o600});
 chmodSync(".lab5-local.json",0o600);
}
ensure(await admin.from("properties").upsert([
 {...listing,id:ids.approved,owner_id:saved.ownerA.id,status:"approved"},
 {...listing,id:ids.draftA,address:"200 Fictional Cedar Lane",owner_id:saved.ownerA.id,status:"draft"},
 {...listing,id:ids.draftB,address:"300 Fictional Pine Lane",owner_id:saved.ownerB.id,status:"draft"},
]));
ensure(await admin.from("sponsors").upsert([
 {id:ids.active,owner_id:saved.ownerA.id,name:"Fictional Community Market",description:"Synthetic classroom sponsor, not a real endorsement.",website_url:"https://example.com/sponsors/market",active:true},
 {id:ids.inactive,owner_id:saved.ownerA.id,name:"Fictional Home Services",description:"Synthetic inactive sponsor used for denial tests.",website_url:"https://example.com/sponsors/home",active:false},
]));
ensure(await admin.from("property_sponsors").upsert([
 {property_id:ids.approved,sponsor_id:ids.active},
 {property_id:ids.approved,sponsor_id:ids.inactive},
 {property_id:ids.draftA,sponsor_id:ids.active},
]));
ensure(await admin.from("inquiries").upsert({id:ids.inquiry,property_id:ids.approved,
 sender_id:saved.ownerB.id,message:"Fictional inquiry for the classroom security test only."}));
console.log("PASS: four fictional local accounts, three properties, two sponsors, three links and one inquiry seeded.");
