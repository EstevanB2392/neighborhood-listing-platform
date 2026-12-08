import {readFileSync,existsSync} from "node:fs";
import {spawnSync} from "node:child_process";
const readiness=JSON.parse(readFileSync("docs/release/v0.5.0-readiness.json","utf8"));
const blockers=[];
for(const name of ["lab7Scope","reviewedMainIntegration","hostedDeployment","privateWindowSmoke","demo","rollback"])
 if(readiness[name]?.status!=="complete" || !readiness[name]?.evidence)blockers.push(`${name}: actual completion/evidence missing`);
if(readiness.usability?.status!=="complete" || !readiness.usability?.evidence ||
 !(readiness.usability.participantCount>=5 || readiness.usability.instructorApprovedAlternative))blockers.push("usability: five real participants or documented instructor-approved alternative required");
function git(args){const r=spawnSync("git",args,{encoding:"utf8"});return r.status===0?r.stdout.trim():null;}
const branch=git(["branch","--show-current"]),sha=git(["rev-parse","HEAD"]);
if(branch!=="main")blockers.push("Current checkout is not main");
if(git(["diff","HEAD","--"]))blockers.push("Tracked integration changes are not committed");
if(readiness.hostedDeployment?.commit!==sha)blockers.push("Hosted deployment commit does not match current main HEAD");
try{
 const url=new URL(readiness.hostedDeployment?.url);
 if(url.protocol!=="https:" || /localhost|127\.0\.0\.1|github\.dev|app\.github\.dev/i.test(url.hostname))throw new Error("Not a hosted release URL");
}catch{blockers.push("Actual hosted HTTPS deployment URL missing");}
const report="docs/evidence/lab8/local-check-results.json";
if(!existsSync(report) || !JSON.parse(readFileSync(report,"utf8")).passed)blockers.push("Integrated local production evidence missing/failing");
if(branch==="main" && sha){
 const ci=spawnSync("gh",["run","list","--repo","EstevanB2392/neighborhood-listing-platform",
  "--workflow","midterm-validation.yml","--commit",sha,"--branch","main","--status","success",
  "--limit","10","--json","headSha,conclusion,url"],{encoding:"utf8"});
 if(ci.status!==0)blockers.push("Cannot verify exact-main-commit CI");
 else if(!JSON.parse(ci.stdout).some(run=>run.headSha===sha && run.conclusion==="success"))blockers.push("No successful full integration workflow for exact main HEAD");
}
if(blockers.length){console.log("HOLD v0.5.0 — not release-ready:\n- "+blockers.join("\n- "));process.exitCode=1;}
else console.log("Recorded evidence and main-commit CI gates passed. Review the evidence before the authorized tag/release action. No tag or release was created.");
