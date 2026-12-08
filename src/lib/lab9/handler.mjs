import 'server-only';
import twilio from 'twilio';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {openStore} from './store.mjs';
import {Problem,VOICE_XML,EMPTY_XML,createLimiter,readForm,validatePayload} from './protocol.mjs';
const limited=new Map();
function configuration(){
 const config=JSON.parse(readFileSync(resolve('.lab9/config.json'),'utf8'));
 if((process.env.LAB9_MODE ?? 'simulator')!=='simulator' || config.mode!=='simulator')throw new Problem(503,'Live mode is unavailable');
 if(typeof config.token!=='string' || config.token.length<32)throw new Problem(503,'Simulator configuration unavailable');
 for(const kind of ['voice','sms','status']){
  const url=new URL(config.urls[kind]);
  if(!['127.0.0.1','localhost'].includes(url.hostname) || url.protocol!=='http:' || url.username || url.password || url.hash)
   throw new Problem(503,'Simulator configuration unavailable');
 }
 return config;
}
function response(message,status){return Response.json({error:message},{status,headers:{'Cache-Control':'no-store'}});}
export async function handleWebhook(request,kind){
 try{
  if(request.method!=='POST')return response('Method not allowed',405);
  const config=configuration();
  if(!Object.hasOwn(config.urls,kind))throw new Problem(404,'Webhook not found');
  const limit=Number(process.env.LAB9_RATE_LIMIT ?? 120);
  if(!Number.isInteger(limit) || limit<1 || limit>1000)throw new Problem(503,'Simulator configuration unavailable');
  if(!limited.has(kind))limited.set(kind,createLimiter(limit));
  if(!limited.get(kind)())return new Response('{"error":"Too many requests"}',{status:429,headers:{'Content-Type':'application/json','Retry-After':'60','Cache-Control':'no-store'}});
  const actual=new URL(request.url),expected=new URL(config.urls[kind]);
  if(actual.pathname+actual.search!==expected.pathname+expected.search)throw new Problem(403,'Invalid signature');
  const {params}=await readForm(request);
  const signature=request.headers.get('x-twilio-signature') ?? '';
  if(!/^[A-Za-z0-9+/]{27}=$/.test(signature) || !twilio.validateRequest(config.token,signature,config.urls[kind],params))
   throw new Problem(403,'Invalid signature');
  const row=validatePayload(kind,params);
  const ledger=process.env.LAB9_LEDGER_NAME ?? 'state.sqlite';
  if(!['state.sqlite','test-state.sqlite'].includes(ledger))throw new Problem(503,'Simulator configuration unavailable');
  const store=openStore(resolve('.lab9',ledger));
  try{
   if(kind==='voice')store.voice(row,process.env.LAB9_SMS_ENABLED==='true');
   else if(kind==='sms')store.sms(row);
   else store.status(row);
  }finally{store.close();}
  return new Response(kind==='voice'?VOICE_XML:EMPTY_XML,{status:200,headers:{'Content-Type':'text/xml; charset=utf-8','Cache-Control':'no-store'}});
 }catch(error){
  // No raw errors, signatures, tokens, full phone numbers, bodies or headers logged.
  if(error instanceof Problem)return response(error.message,error.status);
  return response('Webhook temporarily unavailable',503);
 }
}
