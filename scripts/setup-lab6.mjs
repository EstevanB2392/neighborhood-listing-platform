import {spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,chmodSync} from "node:fs";
import {localConfig} from "./lab5-local.mjs";
localConfig();
if(!readFileSync("supabase/config.toml","utf8").includes('project_id = "cis3610-lab5"'))throw new Error("Expected dedicated local Lab 5/6 project ID");
function run(command,args){const r=spawnSync(command,args,{stdio:"inherit"});if(r.status!==0)throw new Error(`Failed: ${command} ${args.join(" ")}`);}
const branch=spawnSync("git",["branch","--show-current"],{encoding:"utf8"});
if(branch.stdout.trim()!=="feature/sponsor-matching")throw new Error("Use feature/sponsor-matching first");
const pkg=JSON.parse(readFileSync("package.json","utf8"));
pkg.scripts={...pkg.scripts,"setup:lab6":"node scripts/setup-lab6.mjs","seed:lab6":"node scripts/seed-lab6.mjs",
 "test:lab6":"node --test tests/lab6-matching.test.mjs","check:lab6":"node scripts/check-lab6.mjs"};
writeFileSync("package.json",JSON.stringify(pkg,null,2)+"\n");
// Dependencies already exist. Start/reuse the same local stack; do not reset it.
console.log("Starting/reusing the existing local Supabase project; no new dependencies required.");
const started=spawnSync("npx",["--no-install","supabase","start","--exclude",
 "studio,realtime,storage-api,imgproxy,mailpit,logflare,vector,supavisor,edge-runtime"],
 {encoding:"utf8",maxBuffer:10*1024*1024});
if(started.status!==0){
 console.error((started.stderr ?? "").split("\n").filter(line=>
  !/key|token|secret|password|postgres(?:ql)?:\/\/|eyJ|sb_secret_/i.test(line)).slice(-20).join("\n"));
 throw new Error("Local Supabase startup failed");
}
const status=spawnSync("npx",["--no-install","supabase","status","-o","json"],{encoding:"utf8"});
if(status.status!==0)throw new Error("Cannot read local status");
const config=JSON.parse(status.stdout);
if(!config.API_URL || !["127.0.0.1","localhost"].includes(new URL(config.API_URL).hostname) || !config.ANON_KEY || !config.SERVICE_ROLE_KEY)
 throw new Error("Expected complete loopback-only local configuration");
if(!readFileSync(".env.local","utf8").startsWith("# Lab 5 local-only generated configuration"))
 throw new Error("Existing non-generated environment file preserved; do not overwrite it");
writeFileSync(".env.local",["# Lab 5 local-only generated configuration",`SUPABASE_URL=${config.API_URL}`,
 `SUPABASE_ANON_KEY=${config.ANON_KEY}`,`SUPABASE_SERVICE_ROLE_KEY=${config.SERVICE_ROLE_KEY}`,""].join("\n"),{mode:0o600});
chmodSync(".env.local",0o600);
process.env.SUPABASE_URL=config.API_URL;
process.env.SUPABASE_ANON_KEY=config.ANON_KEY;
process.env.SUPABASE_SERVICE_ROLE_KEY=config.SERVICE_ROLE_KEY;
run("npx",["--no-install","supabase","migration","up","--local"]);
run("node",["scripts/seed-lab5.mjs"]);
run("node",["scripts/seed-lab6.mjs"]);
console.log("PASS: Lab 6 local migration and fictional fixtures ready.");
