// Gleichheit: das Skript der Werkstatt (bauer/rest.mjs auf dem Bus) und form/rest.js auf denselben Eingängen geben dieselben Bytes.
//   node scripts/planspiel-direkt-1223/rest-gleich.mjs <Ordner planspiel-direkt-1223 des Bus> <ausgepacktes Muster (d1.json, d2.json)> [Arbeitsordner]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { eingaenge, gewuerzt } from './rest-eingang.mjs'; import { restForm } from '../../src/modules/planspielFassung/direkt/form/rest.js'
const [bus, muster, arbeit = path.join(os.tmpdir(), 'rest-gleich')] = process.argv.slice(2); if (!muster) { console.error('Ordner des Bus und des Musters fehlen'); process.exit(2) }
const B=path.resolve(bus,'bauer')+'/', S=path.resolve(muster)
const D1=JSON.parse(fs.readFileSync(S+'/d1.json')), D2=JSON.parse(fs.readFileSync(S+'/d2.json'))
const Q=path.resolve(arbeit); let schlecht=0; fs.mkdirSync(Q+'/echt/app',{recursive:true}); fs.mkdirSync(Q+'/echt/bau',{recursive:true}); fs.writeFileSync(Q+'/daten.mjs',fs.readFileSync(B+'daten.mjs')); fs.writeFileSync(Q+'/rest.mjs',fs.readFileSync(B+'rest.mjs','utf8').replace("'/WERKSTATT/final/'",JSON.stringify(Q+'/')).replace(/q\.‹ORT-4069›/g,'q.weiss'))
let u=0, n; const zaehl=(a,b,p='')=>{ if(a&&b&&typeof a==='object'&&typeof b==='object'){ for(const k of new Set([...Object.keys(a),...Object.keys(b)])) zaehl(a[k],b[k],p+'/'+k); return } n.t++; if(!Object.is(a,b)){ n.x++; if(u++<15) console.log(p,JSON.stringify(a),JSON.stringify(b)) } }
for (const [name, wuerz] of [['glatt',(x)=>x],['gewürzt',gewuerzt]]) {
  const E=wuerz(eingaenge(D1,D2)), W=(f,o)=>fs.writeFileSync(Q+'/echt/'+f,JSON.stringify(o))
  W('bau/haeuser.json',D1); W('bau/kennung.json',E.KENN); W('app/stamm.json',{mitarbeiter:E.mitarbeiter}); W('app/verlauf.json',E.VERLAUF); W('app/faelle.json',E.FAELLE); W('app/motoren.json',E.MOTOREN); W('app/bau.json',E.BAU); W('app/stunde.json',E.STUNDE); W('app/profile.json',E.PROFILE); W('app/signale.json',E.SIGNALE); W('app/ablaeufe.json',E.ABLAEUFE); W('app/einstellen.json',E.EINSTELLEN)
  execFileSync('node',[Q+'/rest.mjs']); const alt=fs.readFileSync(Q+'/echt/bau/rest.json','utf8'), t=performance.now(), neu=restForm({D1,...JSON.parse(JSON.stringify(E)),heute:'2026-12-22',kw:'KW 52',jetzt:Date.parse('2026-12-22T12:00:00Z')}), ms=Math.round(performance.now()-t), nt=JSON.stringify(neu)
  n={t:0,x:0}; zaehl(JSON.parse(alt),JSON.parse(nt)); console.log(name,'Werte',n.t,'verschieden',n.x,'byte-gleich',alt===nt,ms+' ms','KB',Math.round(nt.length/1024),'ng',JSON.stringify(neu.ng||null)); if(alt!==nt) schlecht++;
}
process.exit(schlecht?1:0)
