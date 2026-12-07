import { spawnSync } from "node:child_process";
import { existsSync,readFileSync,writeFileSync,chmodSync } from "node:fs";
function run(command,args,capture=false) {
 const r = spawnSync(command,args,{encoding:"utf8",stdio:capture?"pipe":"inherit"});
 if (r.status !== 0) throw new Error(`Command failed: ${command} ${args.join(" ")}`);
 return r.stdout;
}
if (run("git",["branch","--show-current"],true).trim() !== "feature/database") throw new Error("Use feature/database first");
run("docker",["info","--format","{{.ServerVersion}}"]);
run("npm",["install","--save-exact","@supabase/supabase-js@2","server-only@0.0.1"]);
run("npm",["install","--save-dev","--save-exact","supabase@2.75.0"]);
const pkg = JSON.parse(readFileSync("package.json","utf8"));
pkg.scripts = {...pkg.scripts,"setup:lab5":"node scripts/setup-lab5.mjs",
 "seed:lab5":"node scripts/seed-lab5.mjs","check:lab5":"node scripts/check-lab5.mjs",
 "scan:lab5":"node scripts/scan-lab5.mjs"};
writeFileSync("package.json",JSON.stringify(pkg,null,2)+"\n");
// Dedicated project ID; this does not link to or reset any hosted database.
if (existsSync(".env.local") && !readFileSync(".env.local","utf8").startsWith("# Lab 5 local-only generated configuration")) {
 throw new Error("Existing .env.local was preserved. Rename it privately before local Lab 5 setup.");
}
console.log("Starting local Supabase. Initial container downloads can take several minutes.");
// Capture output: CLI status may contain local credentials. Never echo it.
const started = spawnSync("npx",["--no-install","supabase","start","--exclude",
 "studio,realtime,storage-api,imgproxy,inbucket,logflare,vector,supavisor,edge-runtime"],
 {encoding:"utf8",maxBuffer:10*1024*1024});
if (started.status !== 0) {
 // Suppress lines that might contain credentials or connection strings.
 const diagnostic=(started.stderr ?? "").split("\n").filter(line =>
 !/key|secret|token|password|postgres(?:ql)?:\/\/|eyJ|sb_secret_/i.test(line)).slice(-25).join("\n");
 console.error(diagnostic);
 throw new Error("Local Supabase did not start; send the redacted error above.");
}
const raw = run("npx",["--no-install","supabase","status","-o","json"],true);
const config = JSON.parse(raw);
if (!config.API_URL || !config.ANON_KEY || !config.SERVICE_ROLE_KEY) throw new Error("Local status missing required fields");
if (!["localhost","127.0.0.1"].includes(new URL(config.API_URL).hostname)) throw new Error("Expected local API only");
writeFileSync(".env.local",[
 "# Lab 5 local-only generated configuration",
 `SUPABASE_URL=${config.API_URL}`,`SUPABASE_ANON_KEY=${config.ANON_KEY}`,
 `SUPABASE_SERVICE_ROLE_KEY=${config.SERVICE_ROLE_KEY}`,"",
].join("\n"),{mode:0o600});
chmodSync(".env.local",0o600);
run("git",["check-ignore",".env.local",".lab5-local.json"]);
run("npx",["--no-install","supabase","migration","up","--local"]);
run("node",["scripts/seed-lab5.mjs"]);
console.log("PASS: local Supabase initialized, migration applied, fictional seed created. Keys were not printed.");
