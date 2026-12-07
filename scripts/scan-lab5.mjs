import {spawnSync} from "node:child_process";
import {readFileSync,existsSync,mkdirSync,writeFileSync} from "node:fs";
function git(args) {
 const r=spawnSync("git",args,{encoding:"utf8",maxBuffer:64*1024*1024});
 if(r.status!==0) throw new Error("Unable to inspect Git history");
 return r.stdout;
}
// Pattern-based audit; not proof that no conceivable secret exists.
const patterns=[
 /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
 /\bsb_secret_[A-Za-z0-9_-]{16,}/,
 /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}/,
 /\bgithub_pat_[A-Za-z0-9_]{30,}/,
 /\bAKIA[A-Z0-9]{16}\b/,
 /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
 /postgres(?:ql)?:\/\/[^\s:@/]+:[^\s@/]+@(?!localhost\b|127\.0\.0\.1\b)[^\s]+/i,
];
const findings=[];
function inspect(buffer,label) {
 if(buffer.includes(0)) return;
 const text=buffer.toString("utf8");
 if(patterns.some(p=>p.test(text))) findings.push(label);
}
const paths=git(["ls-files","--cached","--others","--exclude-standard","-z"]).split("\0").filter(Boolean);
for(const path of paths) {
 if(/(^|\/)\.env(?:\.local|\.production|\.development)?$/.test(path)) findings.push("tracked environment file: "+path);
 if(existsSync(path)) inspect(readFileSync(path),"working file: "+path);
}
const objects=git(["rev-list","--objects","--all"]).trim().split("\n").filter(Boolean);
let blobs=0;
for(const line of objects) {
 const [oid,...parts]=line.split(" "); const path=parts.join(" ");
 if(!path) continue;
 const type=git(["cat-file","-t",oid]).trim(); if(type!=="blob")continue;
 blobs++;
 const buffer=spawnSync("git",["cat-file","blob",oid],{maxBuffer:64*1024*1024});
 if(buffer.status!==0)throw new Error("Unable to inspect history blob");
 inspect(buffer.stdout,"history blob: "+oid.slice(0,12)+" "+path);
 if(/(^|\/)\.env(?:\.local|\.production|\.development)?$/.test(path)) findings.push("historical environment file: "+path);
}
const ignored=spawnSync("git",["check-ignore",".env.local",".lab5-local.json"],{encoding:"utf8"});
if(ignored.status!==0 || ignored.stdout.trim().split("\n").length!==2) findings.push("local credential files are not both ignored");
const out={passed:findings.length===0,checkedAt:new Date().toISOString(),workingFiles:paths.length,
 historyBlobs:blobs,scope:"All locally fetched refs plus tracked/nonignored working files; pattern-based audit only",
 findings:[...new Set(findings)]};
mkdirSync("docs/evidence/lab5",{recursive:true});
writeFileSync("docs/evidence/lab5/secret-scan.json",JSON.stringify(out,null,2)+"\n");
if(findings.length){console.error(out.findings.join("\n"));process.exitCode=1;}
else console.log(`PASS: secret-pattern audit of ${paths.length} files and ${blobs} history blobs; credential files ignored.`);
