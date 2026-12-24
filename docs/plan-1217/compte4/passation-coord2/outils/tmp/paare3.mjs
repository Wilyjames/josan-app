import fs from 'node:fs';
const F='src/modules/ma-design/__tests__/_ma1-1223-zeilen.js'; let t=fs.readFileSync(F,'utf8');
const {ch,fertig}=JSON.parse(fs.readFileSync('/tmp/paare2.json','utf8'));
const kopf='export const MA1_HEUTE_PAARE = Object.freeze([\n'; const i=t.indexOf(kopf)+kopf.length; if(i<kopf.length) throw 1;
let vor=t.slice(0,i), rest=t.slice(i);
const js=(s)=>JSON.stringify(s);
const inhalt=(s)=>js(s).slice(1,-1);
for(const [n,v] of ch){ const a=inhalt(n.slice(0,-1)), b=inhalt(v.slice(0,-1)); const k=rest.split(a).length-1; console.log('ersetzt',k); rest=rest.split(a).join(b); }
const a2='krankTeile, mitEigenerKrankmeldung } from \\"./krankHeute1223.jsx\\";   // A2-ma-15', b2='krankHeld, mitEigenerKrankmeldung } from \\"./krankHeute1223.jsx\\";   // A2-ma-15'; console.log('Import',rest.split(a2).length-1); rest=rest.split(a2).join(b2);
const oben="  // Krank heute, K3 (bc23edd9bd7, 24.12) : trois lignes récrites (la Schicht de nuit garde l'en-tête) ; elles reviennent d'abord à leur forme d'avant, les paires qui suivent la connaissent.\n"+ch.map(([n,v])=>`  [${js(n)}, ${js(v)}],\n`).join('');
fs.writeFileSync(F,vor+oben+rest);
fs.writeFileSync('/tmp/_z2.mjs',vor+oben+rest); const neu=(await import('/tmp/_z2.mjs?'+Date.now())).MA1_HEUTE_PAARE;
console.log('Paare',neu.length,'gleich dem Nachgerechneten',JSON.stringify(neu)===JSON.stringify(fertig));
