export const MAX_BODY_BYTES=16384;
export const VOICE_XML='<?xml version="1.0" encoding="UTF-8"?><Response><Say>CIS 3610 Neighborhood Project simulator. No real messages are sent.</Say><Hangup/></Response>';
export const EMPTY_XML='<?xml version="1.0" encoding="UTF-8"?><Response/>';
export const SMS_TEMPLATE='CIS 3610 Neighborhood Project: this is your simulated confirmation. No real SMS was sent. Reply STOP to opt out.';
export const FIXTURES={service:'+12025550100',alpha:'+12025550123',beta:'+12025550124'};
export class Problem extends Error{constructor(status,message){super(message);this.status=status;}}
export function suffix(phone){return '***'+phone.slice(-4);}
export function sid(value,prefix){
 if(typeof value!=='string' || !new RegExp('^'+prefix+'[0-9a-fA-F]{32}$').test(value))throw new Problem(400,'Invalid webhook payload');
 return prefix+value.slice(2).toLowerCase();
}
export function parseForm(raw){
 if(!raw || /%(?![0-9a-fA-F]{2})/.test(raw))throw new Problem(400,'Invalid form body');
 const params=Object.create(null);
 for(const part of raw.split('&')){
  const offset=part.indexOf('=');
  if(offset<1)throw new Problem(400,'Invalid form body');
  let key,value;
  try{key=decodeURIComponent(part.slice(0,offset).replace(/\+/g,' '));value=decodeURIComponent(part.slice(offset+1).replace(/\+/g,' '));}
  catch{throw new Problem(400,'Invalid form body');}
  if(!/^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(key) || Object.hasOwn(params,key) || /[\u0000-\u001f\u007f]/.test(value) || value.length>2048)
   throw new Problem(400,'Invalid form body');
  params[key]=value;
  if(Object.keys(params).length>40)throw new Problem(400,'Invalid form body');
 }
 return params;
}
export async function readForm(request,{maxBytes=MAX_BODY_BYTES,timeoutMs=5000}={}){
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/x-www-form-urlencoded')
  throw new Problem(415,'Unsupported content type');
 const length=request.headers.get('content-length');
 if(length && (!/^\d+$/.test(length) || Number(length)>maxBytes))throw new Problem(413,'Request body too large');
 const reader=request.body?.getReader();if(!reader)throw new Problem(400,'Invalid form body');
 const deadline=Date.now()+timeoutMs,chunks=[];let bytes=0;
 try{
  while(true){
   let timer;
   const chunk=await Promise.race([reader.read(),new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(new Problem(408,'Request body timed out')),Math.max(0,deadline-Date.now()));
   })]).finally(()=>clearTimeout(timer));
   if(chunk.done)break;
   bytes+=chunk.value.byteLength;if(bytes>maxBytes)throw new Problem(413,'Request body too large');
   chunks.push(chunk.value);
  }
  const data=new Uint8Array(bytes);let offset=0;
  for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length;}
  let raw;
  try{raw=new TextDecoder('utf-8',{fatal:true}).decode(data);}catch{throw new Problem(400,'Invalid form body');}
  return {raw,params:parseForm(raw)};
 }catch(error){void reader.cancel().catch(()=>{});throw error;}
}
export function validatePayload(kind,params){
 if(['consent','optIn','smsEnabled'].some(key=>Object.hasOwn(params,key)))throw new Problem(400,'Consent is configured server-side');
 if(kind==='voice'){
  if(params.To!==FIXTURES.service || !['ringing','in-progress','completed'].includes(params.CallStatus))throw new Problem(400,'Invalid webhook payload');
  const recipient=Object.entries(FIXTURES).find(([name,phone])=>name!=='service' && phone===params.From)?.[0];
  if(!recipient)throw new Problem(400,'Only synthetic fixture contacts are accepted');
  return {id:sid(params.CallSid,'CA'),recipient,fromSuffix:suffix(params.From),toSuffix:suffix(params.To)};
 }
 if(kind==='sms'){
  if(params.To!==FIXTURES.service || typeof params.Body!=='string' || params.Body.length>160)throw new Problem(400,'Invalid webhook payload');
  const recipient=Object.entries(FIXTURES).find(([name,phone])=>name!=='service' && phone===params.From)?.[0];
  if(!recipient)throw new Problem(400,'Only synthetic fixture contacts are accepted');
  return {id:sid(params.MessageSid,'SM'),recipient,stop:params.Body.trim().toUpperCase()==='STOP',fromSuffix:suffix(params.From),toSuffix:suffix(params.To)};
 }
 if(kind==='status'){
  if(params.From!==FIXTURES.service || !['queued','sending','sent','delivered','failed','undelivered'].includes(params.MessageStatus))throw new Problem(400,'Invalid webhook payload');
  const recipient=Object.entries(FIXTURES).find(([name,phone])=>name!=='service' && phone===params.To)?.[0];
  if(!recipient)throw new Problem(400,'Only synthetic fixture contacts are accepted');
  return {id:sid(params.MessageSid,'SM'),recipient,status:params.MessageStatus,fromSuffix:suffix(params.From),toSuffix:suffix(params.To)};
 }
 throw new Problem(404,'Webhook not found');
}
export function createLimiter(limit=120,windowMs=60000,clock=()=>Date.now()){
 let start=clock(),count=0;
 return ()=>{const now=clock();if(now<start || now-start>=windowMs){start=now;count=0;}return ++count<=limit;};
}
