import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
mkdirSync('docs/evidence/lab9',{recursive:true});const results=[];
function run(name,command,args){console.log('Checking:',name);const r=spawnSync(command,args,{stdio:'inherit'});results.push({name,passed:r.status===0});if(r.status!==0)throw new Error('Check failed: '+name);}
try{
 run('Existing unit regressions plus webhook protocol/durable store tests','node',['--test','tests/lab2-filters.test.mjs','tests/lab3-contract.test.mjs','tests/lab5-validation.test.mjs','tests/lab6-matching.test.mjs','tests/lab8-data.test.mjs','tests/lab9-protocol.test.mjs','tests/lab9-store.test.mjs']);
 run('Lint','npm',['run','lint']);run('Production build','npm',['run','build']);
 run('Official SDK signatures and production webhook/restart tests','node',['scripts/test-lab9-live.mjs']);
 run('Reproducible local provider/application event reconciliation','node',['scripts/demo-lab9.mjs']);
 const audit=spawnSync('npm',['audit','--omit=dev','--json'],{encoding:'utf8'}),report=JSON.parse(audit.stdout);
 writeFileSync('docs/evidence/lab9/dependency-audit-production.json',JSON.stringify(report,null,2)+'\n');
 if(audit.status!==0 || report.metadata?.vulnerabilities?.total!==0)throw new Error('Production dependency audit requires review');
 results.push({name:'Production dependency audit',passed:true});
 const path='docs/evidence/lab5/secret-scan.json',prior=existsSync(path)?readFileSync(path):null;
 try{run('Current source/fetched-history secret-pattern scan','node',['scripts/scan-lab5.mjs']);writeFileSync('docs/evidence/lab9/secret-scan.json',readFileSync(path));}
 finally{if(prior)writeFileSync(path,prior);}
 console.log('PASS: all Lab 9 simulator checks completed. No real calls, SMS or Twilio service requests made.');
}catch(error){console.error(error.message);process.exitCode=1;if(results.every(r=>r.passed))results.push({name:error.message,passed:false});}
finally{writeFileSync('docs/evidence/lab9/check-results.json',JSON.stringify({passed:!process.exitCode,checkedAt:new Date().toISOString(),results,mode:'local simulator; no paid/hosted services required'},null,2)+'\n');}
