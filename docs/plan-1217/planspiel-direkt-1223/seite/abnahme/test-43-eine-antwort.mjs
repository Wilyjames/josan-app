// Der Raum „Probe“ im Zwilling und „Die Planempfehlung“: eine Rechnung, eine Zahl. Auch mit einer Annahme.
import { probe } from './lib.mjs';
const gut = await probe('test-43-eine-antwort', process.argv[2], async T => {
  const ruhe = async () => { await T.p.waitForTimeout(250); await T.warte('R.laeuft===0', 60000); await T.p.waitForTimeout(400); };
  const lies = async () => { await T.js(() => { modus(2); act('sim:3'); }); await ruhe(); const plan = await T.text('#seite'), k = await T.js(() => KOMB().map(p => [p.n, p.std, std(p.std)])); const raum = []; for (let i = 0; i < 3; i++) { await T.js(i => { modus(0); act('ding:' + EINEANTWORT.l[i]); }, i); await ruhe(); raum.push(await T.js(i => [OBJ[EINEANTWORT.l[i]].u, OBJ[EINEANTWORT.l[i]].s, document.body.innerText.includes(std(OBJ[EINEANTWORT.l[i]].s || 0))], i)); } return { plan, k, raum }; };
  T.pruefe('Drei Zeilen im Raum', (await T.js(() => EINEANTWORT.l.length)) === 3);
  const a = await lies(); T.pruefe('Ohne Annahme: gleiche Schritte, gleiche Stunden', a.k.every((p, i) => p[0] === a.raum[i][0] && p[1] === a.raum[i][1]), JSON.stringify([a.k, a.raum])); T.pruefe('Die Stunden stehen auf dem Schirm, im Raum und im Plan', a.raum.slice(0, a.k.length).every(r => r[2]) && a.plan.includes(a.k[0][2]));
  T.pruefe('Die alte Zahl ist weg', !/11 Fahrzeuge wechseln/.test(await T.js(() => JSON.stringify(OBJ.filter(o => o.a === 'plan').map(o => [o.n, o.u, o.g]).filter(x => /^Plan /.test(x[0])))))); await T.bild('raum');
  await T.js(() => { const f = KOMB()[0].x.p[0]; AN.setze('aus', f, 1); }); await ruhe(); const b = await lies(); T.pruefe('Mit einer Annahme: wieder gleich', b.k.every((p, i) => p[0] === b.raum[i][0] && p[1] === b.raum[i][1]), JSON.stringify([b.k, b.raum]));
  T.pruefe('Was anders zählt, sagt es', await T.js(() => { const l = HAUS.zwilling.r[5][3].map(d => OBJ[d]).filter(o => /^Probe: /.test(o.n) && /Std\./.test(o.g)); return l.length > 0 && l.every(o => /nur fehlende Personen/.test(o.g)); }));
});
process.exit(gut ? 0 : 1);
