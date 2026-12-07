import {spawn,spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync} from "node:fs";
import {setTimeout as delay} from "node:timers/promises";
import {localConfig} from "./lab5-local.mjs";
localConfig();
const results=[];
function run(name,command,args){
 console.log(`Checking: ${name}`);
 const r=spawnSync(command,args,{stdio:"inherit"});
 results.push({name,passed:r.status===0});
 if(r.status!==0)throw new Error(`Check failed: ${name}`);
}
let server;
try{
 run("Lab 2 filters and Lab 3 contract regression tests","node",["--test","tests/lab2-filters.test.mjs","tests/lab3-contract.test.mjs"]);
 run("Lab 5 strict request validation","node",["--test","tests/lab5-validation.test.mjs"]);
 run("Lint","npm",["run","lint"]);
 run("Production build","npm",["run","build"]);
 // This resets only the dedicated local project named in supabase/config.toml.
 run("Rebuild schema from versioned migrations in clean local database","npx",["--no-install","supabase","db","reset","--local","--no-seed"]);
 run("Seed fictional local Auth users and records","node",["scripts/seed-lab5.mjs"]);
 server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","3105"],
  {stdio:"ignore",env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});
 let ready=false;
 for(let attempt=0;attempt<90;attempt++){
  if(server.exitCode!==null)throw new Error("Test server exited; ensure port 3105 is free");
  try{const r=await fetch("http://127.0.0.1:3105/api/lab5/listings");if(r.ok){ready=true;break;}}catch{}
  await delay(500);
 }
 if(!ready)throw new Error("Production test server did not become ready");
 run("Real RLS denials, persistence, API authentication and admin authorization","node",["scripts/test-lab5-live.mjs"]);
 // A second, misconfigured server proves safe errors without changing saved config.
 const bad=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","3106"],
 {stdio:"ignore",env:{...process.env,SUPABASE_URL:"",SUPABASE_ANON_KEY:""}});
 try{
  let response;
  for(let attempt=0;attempt<60;attempt++){
   try{response=await fetch("http://127.0.0.1:3106/api/lab5/listings");break;}catch{}
   if(bad.exitCode!==null)throw new Error("Misconfiguration test server exited; ensure port 3106 is free");
   await delay(500);
  }
  if(!response || response.status!==503 || JSON.stringify(await response.json())!==JSON.stringify({error:"Unable to load listings"}))
   throw new Error("Expected a generic 503 without database details");
  results.push({name:"Misconfigured database returns safe 503",passed:true});
 }finally{bad.kill("SIGTERM");}
 run("Working files and fetched Git history secret-pattern scan","node",["scripts/scan-lab5.mjs"]);
 console.log("PASS: all Lab 5 command checks completed");
}catch(error){
 console.error(error.message);process.exitCode=1;
 if(results.every(r=>r.passed))results.push({name:error.message,passed:false});
}finally{
 server?.kill("SIGTERM");
 mkdirSync("docs/evidence/lab5",{recursive:true});
 writeFileSync("docs/evidence/lab5/check-results.json",JSON.stringify({passed:!process.exitCode,
 checkedAt:new Date().toISOString(),results,browserVerification:"Not yet reported"},null,2)+"\n");
}
