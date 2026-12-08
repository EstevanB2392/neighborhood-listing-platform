import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync,rmSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHmac} from 'node:crypto';
import twilio from 'twilio';
import {startServer} from './lab9-runner.mjs';
import {openStore} from '../src/lib/lab9/store.mjs';
import {FIXTURES,VOICE_XML} from '../src/lib/lab9/protocol.mjs';
const config=JSON.parse(readFileSync('.lab9/config.json','utf8'));
const path=resolve('.lab9/test-state.sqlite'),results=[];let server,logs='';
for(const suffix of ['','-wal','-shm'])rmSync(path+suffix,{force:true});
const call=(digit,phone=FIXTURES.alpha)=>({CallSid:'CA'+digit.repeat(32),From:phone,To:FIXTURES.service,CallStatus:'in-progress'});
const snapshot=()=>{const store=openStore(path);try{return store.snapshot();}finally{store.close();}};
async function check(name,fn){try{await fn();results.push({name,passed:true});console.log('PASS:',name);}catch{results.push({name,passed:false});console.error('FAIL:',name);}}
function sign(kind,params,url=config.urls[kind]){return twilio.getExpectedTwilioSignature(config.token,url,params);}
async function post(kind,params,options={}){
 const body=options.body ?? new URLSearchParams(params).toString();
 return fetch(`http://127.0.0.1:3110/api/telephony/${kind}`+(options.query ?? ''),{
  method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','X-Twilio-Signature':options.signature ?? sign(kind,params),...options.headers},body,
 });
}
async function restart(extra={}){if(server){logs+=server.logs();await server.stop();}server=await startServer(extra);}
try{
 await restart();
 await check('official SDK signature matches an independent fixed-form HMAC computation',()=>{
  const params=call('1');const canonical=config.urls.voice+Object.keys(params).sort().map(key=>key+params[key]).join('');
  assert.equal(sign('voice',params),createHmac('sha1',config.token).update(canonical).digest('base64'));
 });
 await check('valid signed voice returns minimal XML and default-false SMS creates no confirmation',async()=>{
  const r=await post('voice',call('1'));assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/text\/xml/);
  assert.equal(await r.text(),VOICE_XML);assert.equal(snapshot().outbox.length,0);
 });
 await check('missing or invalid signature has no ledger mutation',async()=>{
  const before=snapshot();
  for(const signature of ['', 'invalid', 'A'.repeat(27)+'='])assert.equal((await post('voice',call('2'),{signature})).status,403);
  assert.deepEqual(snapshot(),before);
 });
 await check('wrong callback signature is rejected; forwarding headers cannot redefine the signing URL',async()=>{
  const params=call('2');
  const wrong=sign('voice',params,'https://evil.test/api/telephony/voice');
  assert.equal((await post('voice',params,{signature:wrong,headers:{'X-Forwarded-Host':'evil.test','X-Forwarded-Proto':'https'}})).status,403);
  assert.equal((await post('voice',params,{headers:{'X-Forwarded-Host':'evil.test','X-Forwarded-Proto':'https'}})).status,200);
  assert.equal((await post('voice',params,{query:'?unexpected=1'})).status,403);
 });
 await check('modified body, duplicate keys and malformed encoding are rejected',async()=>{
  const params=call('3'),before=snapshot();
  assert.equal((await post('voice',params,{body:new URLSearchParams({...params,CallStatus:'completed'}).toString()})).status,403);
  assert.equal((await post('voice',params,{body:new URLSearchParams(params)+'&To=ambiguous'})).status,400);
  assert.equal((await post('voice',params,{body:'From=%ZZ'})).status,400);
  assert.deepEqual(snapshot(),before);
 });
 await check('missing required field and wrong content type are rejected with safe errors',async()=>{
  const {From,...missing}=call('3');assert.equal(From,FIXTURES.alpha);
  const r=await post('voice',missing);assert.equal(r.status,400);assert.deepEqual(await r.json(),{error:'Only synthetic fixture contacts are accepted'});
  assert.equal((await post('voice',call('3'),{headers:{'Content-Type':'application/json'}})).status,415);
 });
 await check('unsupported methods and oversized HTTP body are rejected',async()=>{
  for(const method of ['GET','PUT','PATCH','DELETE','OPTIONS'])assert.equal((await fetch(config.urls.voice,{method})).status,405);
  assert.equal((await post('voice',call('3'),{body:'x='+ 'a'.repeat(16384)})).status,413);
 });
 await restart({LAB9_SMS_ENABLED:'true'});
 await check('enabled simulation plus trusted alpha consent creates one virtual message',async()=>{
  const r=await post('voice',call('3'));assert.equal(r.status,200);assert.equal(snapshot().outbox.length,1);
 });
 await check('concurrent HTTP duplicates create only one confirmation',async()=>{
  const responses=await Promise.all(Array.from({length:6},()=>post('voice',call('4'))));
  for(const r of responses)assert.equal(r.status,200);
  assert.equal(snapshot().outbox.filter(row=>row.call_id===call('4').CallSid).length,1);
 });
 await restart({LAB9_SMS_ENABLED:'true'});
 await check('provider retry after actual Next server restart does not create another confirmation',async()=>{
  const before=snapshot().outbox.length;assert.equal((await post('voice',call('4'))).status,200);assert.equal(snapshot().outbox.length,before);
 });
 await check('forged consent and nonconsenting fixture cannot create a message',async()=>{
  const before=snapshot().outbox.length;
  assert.equal((await post('voice',{...call('5',FIXTURES.beta),consent:'true'})).status,400);
  assert.equal((await post('voice',call('5',FIXTURES.beta))).status,200);assert.equal(snapshot().outbox.length,before);
 });
 await check('simulated STOP persists opt-out and suppresses subsequent consented calls',async()=>{
  const stop={MessageSid:'SM'+'6'.repeat(32),From:FIXTURES.alpha,To:FIXTURES.service,Body:'STOP'};
  assert.equal((await post('sms',stop)).status,200);assert.equal((await post('sms',stop)).status,200);
  const before=snapshot().outbox.length;assert.equal((await post('voice',call('6'))).status,200);assert.equal(snapshot().outbox.length,before);
 });
 await check('unknown and recipient-mismatched status callbacks do not create state',async()=>{
  const before=snapshot(),message=before.outbox[0];
  const params={MessageSid:'SM'+'f'.repeat(32),From:FIXTURES.service,To:FIXTURES.alpha,MessageStatus:'delivered'};
  assert.equal((await post('status',params)).status,404);
  assert.equal((await post('status',{...params,MessageSid:message.message_id,To:FIXTURES.beta})).status,404);
  assert.deepEqual(snapshot(),before);
 });
 await check('known callback is idempotent and terminal state cannot regress',async()=>{
  const message=snapshot().outbox[0];
  const params={MessageSid:message.message_id,From:FIXTURES.service,To:FIXTURES.alpha,MessageStatus:'delivered'};
  for(const status of ['sent','delivered','delivered','queued','failed'])assert.equal((await post('status',{...params,MessageStatus:status})).status,200);
  assert.equal(snapshot().outbox.find(row=>row.message_id===message.message_id).status,'delivered');
 });
 await restart({LAB9_MODE:'live',LAB9_SMS_ENABLED:'true'});
 await check('live mode fails closed even when SMS flag is true',async()=>{
  const before=snapshot();const r=await post('voice',call('7'));assert.equal(r.status,503);assert.deepEqual(await r.json(),{error:'Live mode is unavailable'});assert.deepEqual(snapshot(),before);
 });
 await restart({LAB9_RATE_LIMIT:'2'});
 await check('bounded process-wide limiter returns safe 429 without IP keys',async()=>{
  assert.equal((await post('voice',call('7'))).status,200);assert.equal((await post('voice',call('8'))).status,200);
  const before=snapshot(),r=await post('voice',call('9'));assert.equal(r.status,429);assert.equal(r.headers.get('retry-after'),'60');
  assert.deepEqual(await r.json(),{error:'Too many requests'});assert.deepEqual(snapshot(),before);
 });
 await check('application rows and captured server output contain no full fixture numbers, signing token or raw bodies',()=>{
  const material=JSON.stringify(snapshot())+logs+server.logs();
  for(const value of [config.token,FIXTURES.alpha,FIXTURES.beta,FIXTURES.service,'CallSid=','From=%2B'])assert.equal(material.includes(value),false);
  for(const filename of readdirSync('.lab9').filter(name=>name.startsWith('test-state.sqlite'))){
   const bytes=readFileSync(resolve('.lab9',filename)).toString('latin1');for(const phone of Object.values(FIXTURES))assert.equal(bytes.includes(phone),false);
  }
 });
}finally{if(server)await server.stop();}
mkdirSync('docs/evidence/lab9',{recursive:true});
const snap=snapshot();
writeFileSync('docs/evidence/lab9/route-results.json',JSON.stringify({passed:results.every(r=>r.passed),checkedAt:new Date().toISOString(),
 environment:'Next production server, official Twilio SDK signatures, real local SQLite; no Twilio service calls',results},null,2)+'\n');
writeFileSync('docs/evidence/lab9/redacted-application-events.json',JSON.stringify(snap.events,null,2)+'\n');
if(results.some(r=>!r.passed))process.exitCode=1;
