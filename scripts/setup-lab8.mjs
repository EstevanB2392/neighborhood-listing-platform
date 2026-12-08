import {spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,chmodSync,existsSync} from "node:fs";
if(!readFileSync("supabase/config.toml","utf8").includes('project_id = "cis3610-lab5"'))throw new Error("Expected dedicated local Lab 5/6 project ID");
function run(command,args){const r=spawnSync(command,args,{stdio:"inherit"});if(r.status!==0)throw new Error(`Failed: ${command} ${args.join(" ")}`);}
const branch=spawnSync("git",["branch","--show-current"],{encoding:"utf8"});
if(!process.env.CI && branch.stdout.trim()!=="feature/midterm-integration")throw new Error("Use feature/midterm-integration first");
const pkg=JSON.parse(readFileSync("package.json","utf8"));
pkg.scripts={...pkg.scripts,"setup:lab8":"node scripts/setup-lab8.mjs","test:lab8":"node --test tests/lab8-data.test.mjs",
 "check:lab8":"node scripts/check-lab8.mjs","check:release":"node scripts/release-readiness.mjs"};
writeFileSync("package.json",JSON.stringify(pkg,null,2)+"\n");
if(!process.env.CI){
 run("npm",["install","--save-dev","--save-exact","@playwright/test@1","@axe-core/playwright@4"]);
 run("npx",["--no-install","playwright","install","--with-deps","chromium"]);
}
// Dependencies already exist. Start/reuse the same local stack; do not reset it.
console.log("Starting/reusing the existing local Supabase project; browser tools installed separately; credentials will not be printed.");
let started=spawnSync("npx",["--no-install","supabase","start","--exclude",
 "studio,realtime,storage-api,imgproxy,mailpit,logflare,vector,supavisor,edge-runtime"],
 {encoding:"utf8",maxBuffer:10*1024*1024});
if(started.status!==0){
 const state=spawnSync("docker",["inspect","--format","{{.State.Status}}","supabase_db_cis3610-lab5"],{encoding:"utf8"});
 if(["exited","created"].includes(state.stdout.trim())){
  console.log("Recovering the interrupted local stack while retaining its database volume.");
  const stopped=spawnSync("npx",["--no-install","supabase","stop"],{encoding:"utf8"});
  if(stopped.status===0)started=spawnSync("npx",["--no-install","supabase","start","--exclude",
   "studio,realtime,storage-api,imgproxy,mailpit,logflare,vector,supavisor,edge-runtime"],{encoding:"utf8",maxBuffer:10*1024*1024});
 }
}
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
if(existsSync(".env.local") && !readFileSync(".env.local","utf8").startsWith("# Lab 5 local-only generated configuration"))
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
console.log("PASS: Lab 8 tools and local stack ready. check:lab8 will rebuild only this local synthetic database.");
