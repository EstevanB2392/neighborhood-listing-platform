import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {mkdirSync,chmodSync} from 'node:fs';
import {dirname} from 'node:path';
import {Problem} from './protocol.mjs';
export function openStore(path){
 mkdirSync(dirname(path),{recursive:true,mode:0o700});chmodSync(dirname(path),0o700);
 const db=new DatabaseSync(path,{timeout:5000});chmodSync(path,0o600);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS consent(recipient TEXT PRIMARY KEY CHECK(recipient IN ('alpha','beta')),granted INTEGER NOT NULL CHECK(granted IN (0,1)),opted_out INTEGER NOT NULL DEFAULT 0 CHECK(opted_out IN (0,1)));
 CREATE TABLE IF NOT EXISTS events(event_key TEXT PRIMARY KEY,event_id TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN ('voice','sms','status')),status TEXT NOT NULL CHECK(status IN ('queued','suppressed','opted_out','ignored','sending','sent','delivered','failed','undelivered')),from_suffix TEXT NOT NULL CHECK(length(from_suffix)=7 AND substr(from_suffix,1,3)='***' AND substr(from_suffix,4) NOT GLOB '*[^0-9]*'),to_suffix TEXT NOT NULL CHECK(length(to_suffix)=7 AND substr(to_suffix,1,3)='***' AND substr(to_suffix,4) NOT GLOB '*[^0-9]*'));
 CREATE TABLE IF NOT EXISTS outbox(message_id TEXT PRIMARY KEY,call_id TEXT UNIQUE NOT NULL,recipient TEXT NOT NULL REFERENCES consent(recipient),status TEXT NOT NULL CHECK(status IN ('queued','sending','sent','delivered','failed','undelivered')));
 INSERT OR IGNORE INTO consent(recipient,granted) VALUES('alpha',1),('beta',0);`);
 function transaction(fn){db.exec('BEGIN IMMEDIATE');try{const value=fn();db.exec('COMMIT');return value;}catch(error){db.exec('ROLLBACK');throw error;}}
 function event(key,row,kind,status){db.prepare('INSERT INTO events VALUES(?,?,?,?,?,?)').run(key,row.id,kind,status,row.fromSuffix,row.toSuffix);}
 return {
  voice(row,smsEnabled){return transaction(()=>{
   const key='voice:'+row.id;
   if(db.prepare('SELECT 1 FROM events WHERE event_key=?').get(key))return {duplicate:true};
   const consent=db.prepare('SELECT granted,opted_out FROM consent WHERE recipient=?').get(row.recipient);
   const allowed=smsEnabled===true && consent?.granted===1 && consent?.opted_out===0;
   event(key,row,'voice',allowed?'queued':'suppressed');
   if(allowed){const messageId='SM'+createHash('sha256').update(row.id).digest('hex').slice(0,32);
    db.prepare('INSERT INTO outbox VALUES(?,?,?,?)').run(messageId,row.id,row.recipient,'queued');}
   return {duplicate:false};
  });},
  sms(row){return transaction(()=>{
   const key='sms:'+row.id;if(db.prepare('SELECT 1 FROM events WHERE event_key=?').get(key))return {duplicate:true};
   if(row.stop)db.prepare('UPDATE consent SET opted_out=1 WHERE recipient=?').run(row.recipient);
   event(key,row,'sms',row.stop?'opted_out':'ignored');return {duplicate:false};
  });},
  status(row){return transaction(()=>{
   const message=db.prepare('SELECT * FROM outbox WHERE message_id=?').get(row.id);
   if(!message || message.recipient!==row.recipient)throw new Problem(404,'Unknown simulated message');
   const key='status:'+row.id+':'+row.status;
   if(db.prepare('SELECT 1 FROM events WHERE event_key=?').get(key))return {duplicate:true};
   const terminal=['delivered','failed','undelivered'];const rank={queued:0,sending:1,sent:2,delivered:3,failed:3,undelivered:3};
   const advance=!terminal.includes(message.status) && rank[row.status]>=rank[message.status];
   if(advance)db.prepare('UPDATE outbox SET status=? WHERE message_id=?').run(row.status,row.id);
   event(key,row,'status',advance?row.status:'ignored');return {duplicate:false};
  });},
  snapshot(){return {
   events:db.prepare('SELECT event_id,kind,status,from_suffix,to_suffix FROM events ORDER BY rowid').all(),
   outbox:db.prepare('SELECT message_id,call_id,recipient,status FROM outbox ORDER BY rowid').all(),
   consent:db.prepare('SELECT recipient,granted,opted_out FROM consent ORDER BY recipient').all(),
  };},
  close(){db.close();},
 };
}
