import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {openStore} from '../src/lib/lab9/store.mjs';
function fixture(){const dir=mkdtempSync(join(tmpdir(),'cis3610-lab9-'));return {dir,path:join(dir,'state.sqlite'),cleanup:()=>rmSync(dir,{recursive:true,force:true})};}
const row=(digit='1',recipient='alpha')=>({id:'CA'+digit.repeat(32),recipient,fromSuffix:recipient==='alpha'?'***0123':'***0124',toSuffix:'***0100'});
test('SMS default false, trusted consent and durable opt-out gate simulated outbox',()=>{
 const f=fixture(),store=openStore(f.path);
 try{
  store.voice(row('1'),false);store.voice(row('2','beta'),true);assert.equal(store.snapshot().outbox.length,0);
  store.voice(row('3'),true);assert.equal(store.snapshot().outbox.length,1);
  store.sms({id:'SM'+'4'.repeat(32),recipient:'alpha',stop:true,fromSuffix:'***0123',toSuffix:'***0100'});
  store.voice(row('5'),true);assert.equal(store.snapshot().outbox.length,1);
 }finally{store.close();f.cleanup();}
});
test('duplicate call and database restart preserve one simulated message',()=>{
 const f=fixture();let store=openStore(f.path);
 try{
  assert.equal(store.voice(row(),true).duplicate,false);assert.equal(store.voice(row(),true).duplicate,true);
  store.close();store=openStore(f.path);assert.equal(store.voice(row(),true).duplicate,true);
  assert.equal(store.snapshot().outbox.length,1);assert.equal(store.snapshot().events.length,1);
 }finally{store.close();f.cleanup();}
});
test('unknown callback and recipient mismatch do not create callback state',()=>{
 const f=fixture(),store=openStore(f.path);
 try{
  const before=store.snapshot();
  assert.throws(()=>store.status({id:'SM'+'f'.repeat(32),recipient:'alpha',status:'delivered',fromSuffix:'***0100',toSuffix:'***0123'}),error=>error.status===404);
  assert.deepEqual(store.snapshot(),before);
 }finally{store.close();f.cleanup();}
});
test('duplicate and out-of-order status callbacks do not regress terminal status',()=>{
 const f=fixture(),store=openStore(f.path);
 try{
  store.voice(row(),true);const id=store.snapshot().outbox[0].message_id;
  const status=value=>({id,recipient:'alpha',status:value,fromSuffix:'***0100',toSuffix:'***0123'});
  store.status(status('delivered'));store.status(status('sent'));store.status(status('failed'));store.status(status('delivered'));
  assert.equal(store.snapshot().outbox[0].status,'delivered');assert.equal(store.snapshot().outbox.length,1);
  assert.equal(store.snapshot().events.filter(e=>e.kind==='status').length,3);
 }finally{store.close();f.cleanup();}
});
test('independent concurrent processes claim one call atomically',async()=>{
 const f=fixture();const initialized=openStore(f.path);initialized.close();
 try{
  await Promise.all(Array.from({length:4},()=>new Promise((resolve,reject)=>{
   const child=spawn(process.execPath,['tests/helpers/lab9-store-worker.mjs',f.path,row().id],{stdio:'ignore'});
   child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(new Error('Concurrent store worker failed')));
  })));
  const store=openStore(f.path);try{assert.equal(store.snapshot().outbox.length,1);assert.equal(store.snapshot().events.length,1);}finally{store.close();}
 }finally{f.cleanup();}
});
test('stored rows and SQLite/WAL bytes contain no full fixture numbers or raw bodies',()=>{
 const f=fixture(),store=openStore(f.path);
 try{
  store.voice(row(),true);const snapshot=JSON.stringify(store.snapshot());
  for(const secret of ['+12025550123','+12025550100','CallSid=','X-Twilio-Signature'])assert.equal(snapshot.includes(secret),false);
  for(const file of readdirSync(f.dir)){
   const bytes=readFileSync(join(f.dir,file)).toString('latin1');
   assert.equal(bytes.includes('+12025550123'),false);assert.equal(bytes.includes('+12025550100'),false);
  }
 }finally{store.close();f.cleanup();}
});
