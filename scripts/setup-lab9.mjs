import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync,chmodSync} from 'node:fs';
const branch=spawnSync('git',['branch','--show-current'],{encoding:'utf8'}).stdout.trim();
if(!process.env.CI && branch!=='feature/telephony-webhooks')throw new Error('Use feature/telephony-webhooks first');
const pkg=JSON.parse(readFileSync('package.json','utf8'));
pkg.scripts={...pkg.scripts,'setup:lab9':'node scripts/setup-lab9.mjs','test:lab9':'node --test tests/lab9-protocol.test.mjs tests/lab9-store.test.mjs','check:lab9':'node scripts/check-lab9.mjs','demo:lab9':'node scripts/demo-lab9.mjs'};
writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
if(!process.env.CI){const install=spawnSync('npm',['install','--save-exact','twilio@5'],{stdio:'inherit'});if(install.status!==0)throw new Error('Twilio validation SDK install failed');}
mkdirSync('.lab9',{recursive:true,mode:0o700});chmodSync('.lab9',0o700);
if(!existsSync('.lab9/config.json')){
 const urls=Object.fromEntries(['voice','sms','status'].map(kind=>[kind,`http://127.0.0.1:3110/api/telephony/${kind}`]));
 writeFileSync('.lab9/config.json',JSON.stringify({mode:'simulator',token:randomBytes(32).toString('hex'),urls},null,2),{mode:0o600});
}
chmodSync('.lab9/config.json',0o600);
const ignore=spawnSync('git',['check-ignore','.lab9/config.json','.lab9/state.sqlite'],{encoding:'utf8'});
if(ignore.status!==0)throw new Error('Local simulator config/state must be ignored');
console.log('PASS: simulator configuration created/preserved privately; SMS is disabled unless explicitly enabled for simulation. No real sending adapter exists.');
