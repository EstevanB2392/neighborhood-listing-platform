import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
export async function startServer(extra={},ledger='test-state.sqlite'){
 let logs='';
 const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3110'],{
  env:{...process.env,LAB9_MODE:'simulator',LAB9_SMS_ENABLED:'false',LAB9_RATE_LIMIT:'120',LAB9_LEDGER_NAME:ledger,NEXT_TELEMETRY_DISABLED:'1',...extra},
  stdio:['ignore','pipe','pipe']});
 const capture=chunk=>{logs=(logs+chunk.toString()).slice(-100000);};child.stdout.on('data',capture);child.stderr.on('data',capture);
 async function stop(){
  if(child.exitCode!==null)return;
  await new Promise(resolve=>{const timer=setTimeout(()=>child.kill('SIGKILL'),5000);timer.unref();child.once('exit',()=>{clearTimeout(timer);resolve();});child.kill('SIGTERM');});
 }
 try{
  let ready=false;
  for(let i=0;i<80;i++){
   if(child.exitCode!==null)throw new Error('Production simulator server exited; port 3110 must be free');
   try{if((await fetch('http://127.0.0.1:3110/api/telephony/voice')).status===405){ready=true;break;}}catch{/* Startup wait. */}
   await delay(250);
  }
  if(!ready)throw new Error('Simulator production server did not become ready');
  return {stop,logs:()=>logs};
 }catch(error){await stop();throw error;}
}
