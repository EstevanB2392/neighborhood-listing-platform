import {client,localConfig,ensure} from "./lab5-local.mjs";
const mode=process.argv[2];
if(!["empty","restore"].includes(mode))throw new Error("Use empty or restore");
const admin=client(localConfig().service);
if(mode==="empty"){
 // Scoped to the fictional local seed. Re-run seed:lab5 to restore initial records.
 const ids=["50000000-0000-4000-8000-000000000001","50000000-0000-4000-8000-000000000002","50000000-0000-4000-8000-000000000003"];
 ensure(await admin.from("properties").update({status:"draft"}).in("id",ids));
 console.log("Fictional seed is now unapproved. Reload /lab5 to see the empty state.");
}else{
 const {spawnSync}=await import("node:child_process");
 const r=spawnSync(process.execPath,["scripts/seed-lab5.mjs"],{stdio:"inherit"});
 process.exitCode=r.status ?? 1;
}
