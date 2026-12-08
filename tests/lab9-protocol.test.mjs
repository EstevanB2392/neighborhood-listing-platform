import test from 'node:test';
import assert from 'node:assert/strict';
import {parseForm,readForm,validatePayload,createLimiter,FIXTURES,SMS_TEMPLATE,VOICE_XML} from '../src/lib/lab9/protocol.mjs';
const voice={CallSid:'CA'+'1'.repeat(32),From:FIXTURES.alpha,To:FIXTURES.service,CallStatus:'in-progress'};
const form=values=>new URLSearchParams(values).toString();
function request(body,headers={}){return new Request('http://localhost/api/telephony/voice',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',...headers},body,...(body instanceof ReadableStream?{duplex:'half'}:{})});}
test('parses form values without trimming; plus and encoded plus remain distinct',()=>{
 assert.deepEqual({...parseForm('From=%2B12025550123&Extra=a+b')},{From:FIXTURES.alpha,Extra:'a b'});
 assert.equal(parseForm('Extra=%20spaced%20').Extra,' spaced ');
});
test('rejects duplicate decoded keys, malformed escapes, control characters and prototype keys',()=>{
 for(const body of ['To=a&To=b','To=a&%54o=b','To=%ZZ','From=%C3','__proto__=x','Body=%0A','x',''])
  assert.throws(()=>parseForm(body));
});
test('validates realistic SID, call status and synthetic fixture contacts',()=>{
 const row=validatePayload('voice',voice);assert.equal(row.id,voice.CallSid);assert.equal(row.fromSuffix,'***0123');
 for(const patch of [{CallSid:'CA_TEST_1'},{CallStatus:'unknown'},{From:'+19999999999'},{To:'bad'},{From:undefined}])
  assert.throws(()=>validatePayload('voice',{...voice,...patch}));
});
test('caller-supplied consent flags cannot grant SMS consent',()=>{
 for(const key of ['consent','optIn','smsEnabled'])assert.throws(()=>validatePayload('voice',{...voice,[key]:'true'}));
});
test('only explicit STOP opts out; inbound START does not silently grant consent',()=>{
 const sms={MessageSid:'SM'+'2'.repeat(32),From:FIXTURES.alpha,To:FIXTURES.service,Body:' stop '};
 assert.equal(validatePayload('sms',sms).stop,true);assert.equal(validatePayload('sms',{...sms,Body:'START'}).stop,false);
});
test('rejects unexpected content types and actual oversized bytes without trusting headers',async()=>{
 await assert.rejects(readForm(request('{}',{'content-type':'application/json'})),error=>error.status===415);
 await assert.rejects(readForm(request('x='+ 'a'.repeat(16384))),error=>error.status===413);
 await assert.rejects(readForm(request(form(voice),{'content-length':'20000'})),error=>error.status===413);
});
test('chunked body cap cancels an oversized stream',async()=>{
 let canceled=false;
 const stream=new ReadableStream({start(c){c.enqueue(new Uint8Array(8192));c.enqueue(new Uint8Array(8193));},cancel(){canceled=true;}});
 await assert.rejects(readForm(request(stream)),error=>error.status===413);assert.equal(canceled,true);
});
test('slow/incomplete body has a bounded read deadline',async()=>{
 const stream=new ReadableStream({start(){},cancel(){}});
 await assert.rejects(readForm(request(stream),{timeoutMs:20}),error=>error.status===408);
});
test('all form fields survive parsing for signature validation',async()=>{
 const {params}=await readForm(request(form({...voice,FutureProviderField:'preserved'})));
 assert.equal(params.FutureProviderField,'preserved');assert.equal(Object.keys(params).length,5);
});
test('rate limiter is bounded without an IP or identity key; clock is injectable',()=>{
 let now=100;const allow=createLimiter(2,1000,()=>now);
 assert.equal(allow(),true);assert.equal(allow(),true);assert.equal(allow(),false);now=1100;assert.equal(allow(),true);
});
test('static XML and confirmation template contain project identity, no message/record verb',()=>{
 assert.match(VOICE_XML,/<Response>/);assert.match(VOICE_XML,/CIS 3610/);assert.doesNotMatch(VOICE_XML,/<(?:Message|Sms|Record)[\s>]/);
 assert.match(SMS_TEMPLATE,/CIS 3610/);assert.match(SMS_TEMPLATE,/STOP/);
});
