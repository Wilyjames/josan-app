// Welche Commits (seit Projektbeginn) stehen inhaltlich nicht in Produktion? Je Zweig gruppiert, mit Urteil aus VERDICTS.tsv.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const S='/tmp/claude-0/s/431028195639/scratchpad', REPO=S+'/wt-h94', PROD='6d164ecff82';
const git=(...a)=>execFileSync('git',['-C',REPO,...a],{encoding:'utf8',maxBuffer:1<<30,stdio:['ignore','pipe','ignore']});
const C=JSON.parse(fs.readFileSync(S+'/prod/inventar/inhalt-alles.json','utf8')); const H=new Map(C.map(c=>[c.h,c]));
const aeste=git('for-each-ref',`--no-merged=${PROD}`,'--sort=-committerdate','--format=%(committerdate:unix)|%(refname:lstrip=3)|%(objectname)','refs/remotes/origin').split('\n').filter(Boolean).map(l=>{const[t,b,s]=l.split('|');return{t:+t*1000,b,s}});
const G=new Map(); for(const l of git('rev-list','--parents','--remotes=origin','--not',PROD).split('\n')){if(!l)continue;const[h,...e]=l.split(' ');G.set(h,e)}
console.log('Commits außerhalb der Produktion (mit Merges)',G.size);
const urs=new Map(); const nr=new Map(); let k=0; for(const h of G.keys()) nr.set(h,k++); const seen=new Uint32Array(k); let runde=0;
for(const x of aeste){ if(!G.has(x.s)) continue; runde++; const st=[x.s], mein=[]; seen[nr.get(x.s)]=runde; let n=0;
  while(st.length){const h=st.pop(), e=G.get(h); if(e.length<2){n++; const c=H.get(h); if(c&&c.n) mein.push(h);} for(const q of e){const i=nr.get(q); if(i===undefined||seen[i]===runde) continue; seen[i]=runde; st.push(q);}}
  for(const h of mein){const v=urs.get(h); if(!v||n<v.n) urs.set(h,{x,n});}}
const V=new Map(fs.readFileSync(S+'/bus/docs/plan-1217/registre/VERDICTS.tsv','utf8').split('\n').filter(l=>l&&!l.startsWith('#')).map(l=>l.split('\t')).map(v=>[v[0]+'|'+v[1],v]));
const lots=new Map(); for(const[h,{x}]of urs){const e=lots.get(x.b)||{x,cs:[]};e.cs.push(H.get(h));lots.set(x.b,e)}
const out=[]; for(const{x,cs}of lots.values()){const n=cs.reduce((a,c)=>a+c.n,0),da=cs.reduce((a,c)=>a+c.da,0),daT=cs.reduce((a,c)=>a+c.daT,0); cs.sort((a,b)=>b.t-a.t); const fehlt=cs.filter(c=>c.n-c.da>=3&&c.da/c.n<0.6); const v=V.get('lot|'+x.b)||V.get('annonce|'+x.b);
  out.push({b:x.b,am:new Date(x.t).toISOString().slice(0,10),n,da,daT,fehlt:n-da,anteil:n?da/n:1,anteilT:n?daT/n:1,commits:cs.length,offen:fehlt.length,v:v?v[2]:'',grund:v?v[3]:'',s:cs[0].s,texte:fehlt.slice(0,6).map(c=>c.s)})}
fs.writeFileSync(S+'/prod/inventar/lots.json',JSON.stringify(out));
const z=(f)=>out.filter(f).length; console.log('Zweige mit Code, der nicht per Sha in Produktion ist',out.length,'· inhaltlich ganz drin (≥ 90 %)',z(o=>o.anteil>=.9),'· großteils (60–90 %)',z(o=>o.anteil>=.6&&o.anteil<.9),'· fehlt (< 60 %)',z(o=>o.anteil<.6));
console.log('davon fehlt und in h98f ≥ 90 %',z(o=>o.anteil<.6&&o.anteilT>=.9)); console.log('fehlt mit Urteil',z(o=>o.anteil<.6&&o.v),'· ohne Urteil',z(o=>o.anteil<.6&&!o.v&&o.anteilT<.9));
const m=new Map(); for(const o of out.filter(o=>o.anteil<.6&&!o.v&&o.anteilT<.9)){const k=o.am.slice(0,7)+' '+o.b.split('/')[0];m.set(k,(m.get(k)||0)+1)} console.log([...m].sort().map(([k,n])=>k+': '+n).join('\n'));
