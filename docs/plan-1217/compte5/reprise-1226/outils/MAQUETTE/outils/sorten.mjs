import fs from "node:fs"; const P="/tmp/claude-0/s/752535486673/scratchpad/stadt/docs/plan-1217/planspiel-direkt-1223/seite/"; let L={}; const LEBENTEIL=f=>f(L);
const src=fs.readFileSync(P+"leben-rechner.js","utf8"); L={klemm:0,sanft:0,misch:0,zufall:0}; new Function("LEBENTEIL",src)(LEBENTEIL);
const J=JSON.parse(fs.readFileSync("/tmp/claude-0/s/752535486673/scratchpad/sorten.json")); const l=Array.isArray(J)?J:J.sorten||Object.values(J).find(Array.isArray); console.log(l.length, JSON.stringify(l[0]));
const je={}; for(const x of l){const a=L.wasFuer(x.aktion); if(a)(je[a]??=[]).push(x.aktion);} console.log(je);
const re=/krank|tausch|ersatz|schaden|panne|verlust|tankbeleg|antrag|checkin|checkout|feierabend|unterwegs|psa|rueckgabe|ausgabe|belegt|belegung|bett|werkstatt|unterschr/; console.log("ohne Zeichen:", l.filter(x=>re.test(x.aktion)&&!L.wasFuer(x.aktion)).map(x=>x.aktion+" = "+(x.wort||x.mot||x.anzeige||"")).join("\n"));
