import {spawnSync} from "node:child_process";
import {mkdirSync,writeFileSync} from "node:fs";
import {localConfig} from "./lab5-local.mjs";
localConfig();
// Same predicates and explicit output columns as the PostgREST query, under anon RLS.
const query=`ANALYZE public.sponsor_campaigns; ANALYZE public.sponsors;
BEGIN; SET LOCAL ROLE anon;
EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON)
SELECT c.id,c.sponsor_id,c.status,c.placement,c.start_at,c.end_at,c.primary_zip,c.coverage_zips,c.priority,
 s.id,s.name,s.description,s.website_url,s.active
FROM public.sponsor_campaigns c INNER JOIN public.sponsors s ON s.id=c.sponsor_id
WHERE c.status='approved' AND c.placement='property_detail'
 AND c.start_at<=now() AND c.end_at>now() AND s.active
 AND (c.primary_zip='90026' OR c.coverage_zips @> ARRAY['90026']::text[])
ORDER BY c.priority DESC,c.id ASC LIMIT 101;
ROLLBACK;`;
const r=spawnSync("docker",["exec","-i","supabase_db_cis3610-lab5","psql","-U","postgres","-d","postgres","-qAt","-v","ON_ERROR_STOP=1"],
 {input:query,encoding:"utf8"});
if(r.status!==0)throw new Error("EXPLAIN failed; local database container must be running");
const plan=JSON.parse(r.stdout.trim());
const scans=[];
function visit(node){if(node["Relation Name"])scans.push({relation:node["Relation Name"],type:node["Node Type"],rows:node["Actual Rows"]});for(const child of node.Plans ?? [])visit(child);}
visit(plan[0].Plan);
const report={checkedAt:new Date().toISOString(),scope:"Seven synthetic campaigns, anon RLS, actual join/filter/order/limit; not a production load benchmark",
 executionMs:plan[0]["Execution Time"],planningMs:plan[0]["Planning Time"],scans,plan,
 indexDecision:"No optional indexes added for the tiny classroom fixture. Reassess with representative larger data; primary-key indexes already exist."};
mkdirSync("docs/evidence/lab6",{recursive:true});
writeFileSync("docs/evidence/lab6/query-plan.json",JSON.stringify(report,null,2)+"\n");
console.log(`PASS: actual EXPLAIN ANALYZE captured (${report.executionMs} ms); no speculative indexes added.`);
