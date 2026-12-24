import {execFileSync} from 'node:child_process'; import fs from 'node:fs';
const g=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:1<<28});
const F='src/modules/ma-design/__tests__/_ma1-1223-zeilen.js', M='src/modules/ma-design/MaHeute.jsx', C='bc23edd9bd7';
const {ch}=JSON.parse(fs.readFileSync('/tmp/paare.json','utf8'));
const src=fs.readFileSync(F,'utf8'); fs.writeFileSync('/tmp/_z.mjs',src); const neu=(await import('/tmp/_z.mjs?'+Date.now())).MA1_HEUTE_PAARE;
const an=(liste,t)=>liste.reduce((t,[n,v])=>{const x=t.split(n);return x.length===2?x.join(v):t;},t);
// die drei Zeilen von bc23 zuerst zurück auf ihre Vorform; danach dieselben Paare mit der Vorform statt der neuen
const zurueck=(s)=>ch.reduce((t,[n,v])=>t.split(n.slice(0,-1)).join(v.slice(0,-1)),s);
const teil=(s)=>s.replace('krankTeile, mitEigenerKrankmeldung','krankHeld, mitEigenerKrankmeldung');
neu.forEach((p,i)=>{ if(/krankT|krankHeld|krankKern/.test(p[0]+p[1])) console.log(i, JSON.stringify(p[0]).slice(0,150),'…', /krankTeile|krankT\./.test(p[0]), /krankTeile|krankT\./.test(p[1]), 'geändert durch zurueck:', zurueck(p[0])!==p[0], teil(p[0])!==p[0], teil(p[1])!==p[1]); });
const paare=neu.map(([n,v])=>[teil(zurueck(n)),teil(zurueck(v))]);
const fertig=[...ch,...paare];
const eltern=(r)=>g('rev-list','--parents','-n','1',r).trim().split(' ').slice(1);
const T=(r)=>g('show',`${r}:${M}`);
const cs=g('log','--format=%H','--no-merges','-40','HEAD','--',M).trim().split('\n');
for(const c of cs){ const p=eltern(c)[0]; const a=an(neu,T(c))===an(neu,T(p)), b=an(fertig,T(c))===an(fertig,T(p)); console.log(c.slice(0,11), 'vorher',a,'jetzt',b); }
fs.writeFileSync('/tmp/paare2.json',JSON.stringify({fertig,ch}));
