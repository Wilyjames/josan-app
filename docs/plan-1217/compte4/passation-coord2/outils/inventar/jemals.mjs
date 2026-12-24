// Was stand NIE in Produktion? Für jeden Commit außerhalb der Produktion: welche seiner Zeilen kam nie in der Geschichte der Produktion vor (und nicht in der nächsten Fassung)?
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import readline from 'node:readline'; import { createHash } from 'node:crypto';
const S='/tmp/claude-0/s/431028195639/scratchpad', REPO=S+'/wt-h94', PROD=process.argv[3]||'73884fbbf7f', NAECHSTE=process.argv[2]||'HEAD', DANACH=process.argv[4]||'369f849dc3b';
const PF=['src','supabase/migrations','supabase/functions','workers','scripts/pose','public/sw.js','index.html','vite.config.js'];
const istTest=(f)=>/__tests__|\.test\.|(^|\/)test\//.test(f)||/\.(json|md|txt|snap|tsv)$/.test(f)||/\.gen\.js$/.test(f)||/kern-[0-9a-f]+\.js/.test(f);
const norm=(l)=>l.replace(/\s+/g,' ').trim(), zaehlt=(l)=>l.length>=12&&!/^(\/\/|\*|\/\*|--|#|<!--)/.test(l)&&!/^[\s{}()[\];,]*$/.test(l)&&!/^import .* from /.test(l);
function H(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return 4294967296*(2097151&b)+(a>>>0)}
const sets=[]; const TEIL=8; for(let i=0;i<TEIL;i++) sets.push(new Set()); const add=(h)=>sets[h%TEIL].add(h), hat=(h)=>sets[h%TEIL].has(h);
const strom=(args,zeile)=>new Promise((ok)=>{const p=spawn('git',['-C',REPO,...args],{stdio:['ignore','pipe','ignore']});const rl=readline.createInterface({input:p.stdout,crlfDelay:Infinity});rl.on('line',zeile);rl.on('close',ok)});
const t0=Date.now(), sek=()=>((Date.now()-t0)/1000).toFixed(0)+' s'; let test=false,f='';
await strom(['log','-p','-U0','--no-merges','--no-renames','--no-ext-diff','--format=',PROD,'--',...PF],(l)=>{ if(l.startsWith('+++ ')){f=l.slice(6);test=istTest(f);return} if(test||l[0]!=='+')return; const x=norm(l.slice(1)); if(x.length>=12) add(H(x)); });
console.log('Geschichte der Produktion gelesen',sek(),sets.reduce((a,s)=>a+s.size,0));
const baum=async(ref,set)=>{const d=execFileSync('git',['-C',REPO,'ls-tree','-r','--name-only',ref,...PF],{encoding:'utf8',maxBuffer:1<<30}).split('\n').filter(f=>f&&!istTest(f)&&/\.(js|jsx|mjs|ts|tsx|css|sql|html)$/.test(f)); await strom(['grep','-h','','--no-color',ref,'--',...PF],()=>{}); };
// Bäume über git archive: schneller als einzelne Dateien
const ausBaum=(ref,tun)=>new Promise((ok)=>{const p=spawn('bash',['-c',`cd ${REPO} && git archive ${ref} ${PF.filter(x=>x!=='workers').join(' ')} 2>/dev/null | tar -xO --wildcards '*.js' '*.jsx' '*.mjs' '*.css' '*.sql' '*.html' 2>/dev/null`],{stdio:['ignore','pipe','ignore']});const rl=readline.createInterface({input:p.stdout,crlfDelay:Infinity});rl.on('line',(l)=>{const x=norm(l);if(x.length>=12)tun(H(x))});rl.on('close',ok)});
await ausBaum(PROD,add); console.log('Stand der Produktion',sek(),sets.reduce((a,s)=>a+s.size,0));
const N=new Set(), D=new Set(); await ausBaum(NAECHSTE,(h)=>{if(!hat(h))N.add(h)}); await ausBaum(DANACH,(h)=>{if(!hat(h))D.add(h)}); console.log('nächste Fassung neu',N.size,'danach neu',D.size,sek());
const C=[]; let c=null; test=false;
await strom(['log','-p','-U0','--no-merges','--no-renames','--no-ext-diff','--remotes=origin','--format=%x01%H|%ct|%an|%s','--not',PROD,'--',...PF],(l)=>{
  if(l.charCodeAt(0)===1){const[h,t,an,...s]=l.slice(1).split('|');c={h,t:+t,an,s:s.join('|'),n:0,je:0,na:0,da:0,nie:[],d:{}};C.push(c);return} if(!c)return;
  if(l.startsWith('+++ ')){f=l.slice(6);test=istTest(f);return} if(test||l[0]!=='+')return; const x=norm(l.slice(1)); if(!zaehlt(x))return; c.n++; const h=H(x);
  if(hat(h))c.je++; else if(N.has(h))c.na++; else if(D.has(h))c.da++; else {c.d[f]=(c.d[f]||0)+1; if(c.nie.length<5)c.nie.push(x.slice(0,140))} });
fs.writeFileSync(S+'/prod/inventar/jemals.json',JSON.stringify(C)); console.log('Commits',C.length,'mit Code',C.filter(c=>c.n).length,sek());
const z=(f)=>C.filter(c=>c.n&&f(c)).length; console.log('jemals ganz in Produktion (≥ 95 %)',z(c=>c.je/c.n>=.95),'· mit nächster/danach ≥ 95 %',z(c=>(c.je+c.na+c.da)/c.n>=.95),'· nie zu mehr als 40 %',z(c=>1-(c.je+c.na+c.da)/c.n>.4));
