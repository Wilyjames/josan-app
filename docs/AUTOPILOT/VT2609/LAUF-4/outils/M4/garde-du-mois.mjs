import fs from 'node:fs';
import { corpsDe, facadeLongue } from '/home/user/josan-app/docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/citations-facade.mjs';
const L=JSON.parse('['+fs.readFileSync('/home/user/josan-app/docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4-PART-D-APP.jsonl','utf8')
  .split('\n').filter(x=>x.trim()).join(',')+']');
const SORTIES=new Set(['fahrgemeinschaftenRepository.aktualitaetPruefen','zeitbefundRepository.kastenNachPlan',
'zeitbefundRepository.kastenNachPlanZuruecknehmen','zeitbefundRepository.abrechnungNachtragen']);
const VERROU=/monatSperrePruefen|monatVerriegelt|nachMonatsabschluss|abschlussWache|istGeschlossen|rechnungMonatVerriegelt|monatsWache|MONAT_OFFEN|abgeschlossen/;
const FACADE=/^\s*async\s+(\w+)\s*\([^)]*\)\s*\{\s*return\s+\w+\.\w+\(.*\)\s*;?\s*\},?\s*$/;
for(const r of L.filter(x=>x.defaut==='D-MOIS-CLOS-SANS-GARDE'&&!SORTIES.has(x.tor)).sort((a,b)=>b.gestes-a.gestes)){
  const [f,no]=r.ort.split(':');
  const a=fs.readFileSync('/home/user/josan-app/'+f,'utf8').split('\n');
  let debut=Number(no);
  const nom=(a[debut-1].match(/^\s*async\s+(\w+)\s*\(/)||[])[1];
  const estFacade=FACADE.test(a[debut-1])||(nom&&facadeLongue(a,debut-1,nom));
  if(estFacade&&nom){ const c=corpsDe(f,debut,nom); if(c) debut=c[0]; }
  let fin=a.length;
  for(let i=debut;i<a.length;i++) if(/^  async \w/.test(a[i])){fin=i;break;}
  const hits=[];
  for(let i=debut-1;i<fin;i++) if(VERROU.test(a[i])) hits.push((i+1)+': '+a[i].trim().slice(0,85));
  console.log(`\n${r.gestes}  ${r.chez}  ${r.tor}\n   cité ${r.ort}${estFacade?'  (FAÇADE → corps '+debut+')':''}  corps ${debut}..${fin}`);
  if(!hits.length) console.log('   AUCUNE mention de verrou de mois dans le corps');
  for(const h of hits.slice(0,3)) console.log('   verrou '+h);
}
