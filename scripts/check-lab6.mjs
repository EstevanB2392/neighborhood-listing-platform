import {spawn,spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync,readFileSync,existsSync} from "node:fs";
import {setTimeout as delay} from "node:timers/promises";
import {localConfig} from "./lab5-local.mjs";
localConfig();
const evidence="docs/evidence/lab6";mkdirSync(evidence,{recursive:true});
const results=[];let server;
function run(name,command,args){
 console.log("Checking:",name);
 const r=spawnSync(command,args,{stdio:"inherit"});results.push({name,passed:r.status===0});
 if(r.status!==0)throw new Error("Check failed: "+name);
}
try{
 run("Existing Lab 2/3/5 unit regression and Lab 6 matching tests","node",["--test",
  "tests/lab2-filters.test.mjs","tests/lab3-contract.test.mjs","tests/lab5-validation.test.mjs","tests/lab6-matching.test.mjs"]);
 run("Lint","npm",["run","lint"]);
 run("Production build","npm",["run","build"]);
 run("Restore deterministic Lab 6 fixture","node",["scripts/seed-lab6.mjs"]);
 run("Actual anonymous-RLS EXPLAIN ANALYZE","node",["scripts/explain-lab6.mjs"]);
 server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","3107"],{stdio:"ignore",env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});
 let ready=false;
 for(let i=0;i<90;i++){
  if(server.exitCode!==null)throw new Error("Test server exited; port 3107 must be free");
  try{if((await fetch("http://127.0.0.1:3107/api/lab6/match?propertyId=60000000-0000-4000-8000-000000000001")).ok){ready=true;break;}}catch{/* Wait for local startup only. */}
  await delay(500);
 }
 if(!ready)throw new Error("Test server did not become ready");
 run("Live matching, redirect, column privacy and restrained telemetry checks","node",["scripts/test-lab6-live.mjs"]);
 // Capture production audit without exposing any local configuration.
 const audit=spawnSync("npm",["audit","--omit=dev","--json"],{encoding:"utf8"});
 const report=JSON.parse(audit.stdout);
 writeFileSync(`${evidence}/dependency-audit-production.json`,JSON.stringify(report,null,2)+"\n");
 if(audit.status!==0 || report.metadata?.vulnerabilities?.total!==0)throw new Error("Production dependency audit requires review; see its saved report");
 results.push({name:"Production dependency audit has zero findings",passed:true});
 const previousScan="docs/evidence/lab5/secret-scan.json";
 const previous=existsSync(previousScan)?readFileSync(previousScan):null;
 try{
  run("Current files and fetched-history secret-pattern scan","node",["scripts/scan-lab5.mjs"]);
  writeFileSync(`${evidence}/secret-scan.json`,readFileSync(previousScan));
 }finally{if(previous)writeFileSync(previousScan,previous);}
 console.log("PASS: all Lab 6 command checks completed");
}catch(error){
 console.error(error.message);process.exitCode=1;
 if(results.every(r=>r.passed))results.push({name:error.message,passed:false});
}finally{
 server?.kill("SIGTERM");
 writeFileSync(`${evidence}/check-results.json`,JSON.stringify({checkedAt:new Date().toISOString(),passed:!process.exitCode,
 results,browserVerification:"Pending actual user report; server-rendered HTML checks are not a visibility test"},null,2)+"\n");
}
