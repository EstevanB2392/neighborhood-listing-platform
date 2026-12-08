import {spawn,spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync,readFileSync,existsSync} from "node:fs";
import {setTimeout as delay} from "node:timers/promises";
import {localConfig} from "./lab5-local.mjs";
localConfig();
if(!readFileSync("supabase/config.toml","utf8").includes('project_id = "cis3610-lab5"'))throw new Error("Wrong local project; refusing reset");
const folder="docs/evidence/lab8";mkdirSync(folder,{recursive:true});
const results=[];let server;
function run(name,command,args,extraEnv={}){
 console.log("Checking:",name);
 const r=spawnSync(command,args,{stdio:"inherit",env:{...process.env,...extraEnv}});
 results.push({name,passed:r.status===0});if(r.status!==0)throw new Error("Check failed: "+name);
}
// Preserve earlier labs' reports; run their live checks without overwriting committed history.
const preserve=["docs/evidence/lab5/live-results.json","docs/evidence/lab5/secret-scan.json","docs/evidence/lab6/live-results.json","docs/evidence/lab6/query-plan.json"];
const backups=new Map(preserve.map(path=>[path,existsSync(path)?readFileSync(path):null]));
try{
 run("Unit/regression tests","node",["--test","tests/lab2-filters.test.mjs","tests/lab3-contract.test.mjs","tests/lab5-validation.test.mjs","tests/lab6-matching.test.mjs","tests/lab8-data.test.mjs"]);
 run("Lint","npm",["run","lint"]);run("Production build","npm",["run","build"]);
 run("Rebuild dedicated local database from zero migrations","npx",["--no-install","supabase","db","reset","--local","--no-seed"]);
 run("Seed fictional Lab 5 users/records","node",["scripts/seed-lab5.mjs"]);
 server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","3107"],{stdio:"ignore",env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});
 let ready=false;
 for(let i=0;i<90;i++){
  if(server.exitCode!==null)throw new Error("Production server exited; port 3107 must be free");
  try{if((await fetch("http://127.0.0.1:3107/api/lab5/listings")).ok){ready=true;break;}}catch{/* Startup wait. */}
  await delay(500);
 }
 if(!ready)throw new Error("Production server unavailable");
 run("Lab 5 live RLS/API regression","node",["scripts/test-lab5-live.mjs"],{LAB5_TEST_BASE_URL:"http://127.0.0.1:3107"});
 writeFileSync(`${folder}/lab5-live-results.json`,readFileSync("docs/evidence/lab5/live-results.json"));
 run("Seed fictional sponsor cases","node",["scripts/seed-lab6.mjs"]);
 run("Lab 6 live eligibility/redirect/privacy regression","node",["scripts/test-lab6-live.mjs"]);
 writeFileSync(`${folder}/lab6-live-results.json`,readFileSync("docs/evidence/lab6/live-results.json"));
 run("Actual query-plan review","node",["scripts/explain-lab6.mjs"]);
 writeFileSync(`${folder}/query-plan.json`,readFileSync("docs/evidence/lab6/query-plan.json"));
 run("Production browser: happy path, five failures, responsive, accessibility and impressions","npx",["--no-install","playwright","test"]);
 const audit=spawnSync("npm",["audit","--omit=dev","--json"],{encoding:"utf8"});
 const report=JSON.parse(audit.stdout);writeFileSync(`${folder}/dependency-audit-production.json`,JSON.stringify(report,null,2)+"\n");
 if(audit.status!==0 || report.metadata?.vulnerabilities?.total!==0)throw new Error("Production dependency audit requires review");
 results.push({name:"Production dependency audit",passed:true});
 run("Secret-pattern scan of current files and fetched history","node",["scripts/scan-lab5.mjs"]);
 writeFileSync(`${folder}/secret-scan.json`,readFileSync("docs/evidence/lab5/secret-scan.json"));
 console.log("PASS: Lab 8 local integration checks completed. Hosted release, usability and Lab 7 scope are still pending.");
}catch(error){console.error(error.message);process.exitCode=1;if(results.every(r=>r.passed))results.push({name:error.message,passed:false});}
finally{
 server?.kill("SIGTERM");
 for(const [path,data]of backups)if(data)writeFileSync(path,data);
 const commit=spawnSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).stdout.trim();
 writeFileSync(`${folder}/local-check-results.json`,JSON.stringify({checkedAt:new Date().toISOString(),sourceBaseCommit:commit,
 passed:!process.exitCode,environment:"Local Supabase and Next production server; not hosted deployment",results,
 releaseStatus:"Not releasable until reviewed merges, exact main-commit CI, hosted/private-window smoke, usability and Lab 7 scope evidence"},null,2)+"\n");
}
