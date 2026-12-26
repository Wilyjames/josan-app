// Abnahme 98 · Werkstatt › In Betrieb: Was seit dem Entwurf läuft, steht da mit einem Satz und führt in die App (SMART-1, 26.12.2026)
//   PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-98-werkstatt-ort.mjs x.html      (die Daten brauchen DATEN.bauStand[2] = [[Name, Pfad, Bildschirm, offen 1/0]])
import { probe, direktDa } from './lib.mjs';
if (!direktDa) { console.log('test-98: braucht PS_DIREKT'); process.exit(2); }
const gut = await probe('test-98-werkstatt-ort', process.argv[2], async T => {
  const da = await T.js(() => (DATEN.bauStand[2] || []).map(q => [...q])); T.pruefe('Die Daten nennen laufende Teile, offene und fremde', da.some(q => q[3]) && da.some(q => !q[3]), String(da.length));
  await T.js(() => { act('zu'); oeffnen('ort.umsetzung', 2); }); await T.p.waitForTimeout(400);
  const l = await T.js(() => HAUS['ort.umsetzung'].r[2][3].map(d => ({ d, n: OBJ[d].n, u: OBJ[d].u, g: OBJ[d].g, app: OBJ[d].app })).filter(o => o.app)); await T.bild('raum');
  T.pruefe('Jedes laufende Teil liegt in „In Betrieb“, mit einem Satz', l.length === da.length && l.every(o => o.u === 'läuft in der App' && o.g && !/\bsoll\b|noch nicht/.test(o.g)), JSON.stringify(l.map(o => [o.n, o.g])));
  T.pruefe('Keins davon steht noch unter „Noch nicht gebaut“', await T.js(n => !HAUS['ort.umsetzung'].r[0][3].some(d => n.includes(OBJ[d].n)), l.map(o => o.n)));
  for (const o of [l.find(o => !o.app[4]), l.find(o => o.app[4])]) {
    await T.js(o => { const i = HAUS['ort.umsetzung'].r[2][3].indexOf(o.d); S.ding = '2:' + i; malen({ alles: true }); }, o); await T.p.waitForTimeout(600); await T.bild(o.app[4] ? 'fremd' : 'offen');
    const q = await T.js(d => { const b = [...document.querySelectorAll(`[data-do="gteil:${d}"]`)].find(b => b.getBoundingClientRect().height > 0), t = document.getElementById('seite').innerText; return { knopf: b ? b.innerText : '', h: b ? b.getBoundingClientRect().height : 0, t }; }, o.d);
    if (o.app[4]) { T.pruefe('Nicht offen für dieses Profil: kein Knopf, ein Satz', !q.knopf && q.t.includes('für dein Profil nicht offen: ' + o.app[1]), q.t.slice(-300)); continue; }
    T.pruefe('Der Knopf nennt den Bildschirm und ist groß genug', /In der App öffnen/.test(q.knopf) && q.knopf.includes(o.app[1]) && q.h >= 44, JSON.stringify([q.knopf, q.h]));
    await T.js(() => { window.GEHT = []; const alt = parent.postMessage; parent.postMessage = function (m, ...r) { if (m && m.art === 'geste-oeffnen') window.GEHT.push(m); return alt.call(parent, m, ...r); }; });
    await T.js(d => document.querySelector(`[data-do="gteil:${d}"]`).click(), o.d); await T.p.waitForTimeout(300); const m = await T.js(() => window.GEHT);
    T.pruefe('Ein Druck fragt die App nach genau diesem Bildschirm', m.length === 1 && m[0].pfad === o.app[0], JSON.stringify(m));
  }
});
process.exit(gut ? 0 : 1);
