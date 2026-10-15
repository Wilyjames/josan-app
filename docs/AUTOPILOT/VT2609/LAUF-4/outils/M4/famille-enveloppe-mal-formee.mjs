import fs from 'node:fs';
const dir='/home/user/josan-app/docs/AUTOPILOT/VT2609/LAUF-4';
const P=['notationRepository.regelnZuruecksetzen','notificationsRepository.markAlleGelesen',
'notificationsRepository.sende','notificationsRepository.sendeAlle','notificationsRepository.zurueckziehenAlle',
'verwaltungRepository.psaBestellungLiefern','fuhrparkRepository.speichern','materialRepository.inventarSpeichern'];
const out=[];
for (const f of fs.readdirSync(dir).filter(x=>/^BEWEIS-BANC-.*\.jsonl$/.test(x)).sort())
for (const l of fs.readFileSync(`${dir}/${f}`,'utf8').split('\n')) {
  if(!l.trim()) continue; let o; try{o=JSON.parse(l)}catch{continue}
  if(!P.includes(o.tor)) continue;
  out.push({id:o.id,tor:o.tor,v:o.verdict,q:o.quelle,modus:o.aufruf&&o.aufruf.modus,
    ok:o.ergebnis&&o.ergebnis.erhalten});
}
const parPorte=new Map();
for(const r of out) parPorte.set(r.tor,(parPorte.get(r.tor)||0)+1);
console.log('gestes au relevé sur les 8 portes =',out.length);
for(const [k,v] of parPorte) console.log('  '+String(v).padStart(3)+'  '+k);
const parV=new Map(); for(const r of out) parV.set(r.v,(parV.get(r.v)||0)+1);
console.log('verdicts :',[...parV].map(([a,b])=>a+'='+b).join(' '));
fs.writeFileSync('/tmp/claude-0/-home-user-josan-app/049761ad-3653-5a61-ba2f-494444dfee1b/scratchpad/fam.json',JSON.stringify(out,null,1));
