// Abnahme 59 · Eine Reihenfolge der Vorschläge für App, Leitwerk und Josan (Schalter zwilling:wege_folge_1223, App: direkt/wegeFolge.js) ; dazu „vom Büro“ und Josans Zahl der unbesetzten Schichten.
//   PS_NUR=390 node abnahme/test-59-folge.mjs muster.html        Ausgabe: nur Kennungen und Zahlen.
import { probe } from './lib.mjs';
await probe('test-59-folge', process.argv[2], async T => {
  const { js, pruefe } = T; await js(() => { S.spielt = false; S.ruhig = true; });
  const r = await js(async () => {
    const ruh = ms => new Promise(f => setTimeout(f, ms)), o = { n: 0, mehr: 0, aus: [], an: [], anders: 0, bett: 0, grund: 0, gleich: [], satz: [], wf0: REST.wf || 0 }, warte = async f => { for (let i = 0; i < 300; i++) { const x = f(); if (x) return x; await ruh(50); } return null; };
    const zeig = () => GED.empfehlung(S.fall, true).ohne;
    for (const f of FALL.filter(q => GERECHNET(q.id))) {
      const r = await warte(() => R.fall(f.id)); if (!r || !r.gelesen || !r.opt.length) continue; const g = await warte(() => R.gegen(f.id)); if (!g || !g.gelesen) continue; S.fall = f.id; const l = ALT(r); o.n++; if (l.length < 2) continue; o.mehr++;
      delete REST.wf; const a = zeig(), soll0 = Math.max(0, l.findIndex(x => x.raenge.includes(g.rat))); if (l[a].std !== l[soll0].std) o.aus.push(f.id);
      REST.wf = 1; const b = zeig(), H = x => { const y = x.x, st = y.schritte, bes = y.wahl.flatMap(s => s.bes); return !st.length ? 0 : y.ger === 0 || (/^(fahrzeug|tuev|panne|schaden)/.test(f.id) && !y.f.length) ? 3 : st.some(s => /^Bett suchen/.test(s.text)) || bes.some(q => q.uk && /Unterkunft suchen/.test(q.uk.text)) ? 2 : st.some(s => s.zb.length) || bes.some(q => !q.sicher) ? 1 : 0; }, h = l.map(H), min = Math.min(...h);
      const beste = Math.max(...l.filter((x, i) => h[i] === min).map(x => x.x.ger)); if (h[b] !== min || l[b].x.ger !== beste) o.an.push(`${f.id} ${h.join('')} ${b}`); if (a !== b) o.anders++;
      /* Gegenprobe: Dem Vorschlag vorn fehlt ein Bett. An: ein anderer steht vorn, und der Grund nennt das Hindernis ; aus: es bleibt, wie es war. */
      { const x = l[b].x; x.schritte.push({ text: 'Bett suchen für Übung', p: -1, f: -1, o: -1, zb: [] }); const c = zeig(); if (h.some((q, i) => i !== b && q < 2)) { o.bett++; if (c === b) o.gleich.push(f.id); act('fallId:' + f.id); act('modus:2'); await ruh(60); /* kommt dieselbe Antwort noch einmal aus dem Hintergrund, fehlt der Schritt der Übung darin: Dann wird er dort auch eingesetzt */ const nz = (ALT(R.fall(f.id))[b] || {}).x; if (nz && nz !== x) nz.schritte.push(x.schritte.at(-1)); entscheidungsKarte(); await ruh(60); const t = document.getElementById('fenster').textContent; if (/kleinere Hindernis \([^)]*ein Bett fehlt\)/.test(t)) o.grund++; o.text = (/Gegenüber.{0,140}/.exec(t) || [''])[0]; act('zu'); act('modus:0'); if (nz && nz !== x) nz.schritte.pop(); } delete REST.wf; if (zeig() !== a) o.gleich.push(f.id + ' aus'); REST.wf = 1; x.schritte.pop(); }
      act('fallId:' + f.id); act('modus:2'); await ruh(60); const t = (document.querySelector('.simg') || {}).textContent || ''; if (/undefined|NaN/.test(t)) o.satz.push(t); act('modus:0'); delete REST.wf;
    }
    return o; }).catch(e => ({ fehler: String(e) }));
  console.log(`Zahlen: ${r.n} Fälle, ${r.mehr} mit mehreren Vorschlägen, ${r.anders} anders empfohlen, Bett fehlt bei ${r.bett}, Grund genannt bei ${r.grund}: ${r.text}`);
  pruefe('0 Die Fälle sind gerechnet', !r.fehler && r.n > 0, r.fehler || `${r.n} Fälle, ${r.mehr} mit mehr als einem Vorschlag, ${r.anders} anders empfohlen, Bett fehlt bei ${r.bett}, Grund genannt bei ${r.grund}: ${r.text}`);
  pruefe('1 Schalter aus: empfohlen wird wie bisher', !r.fehler && !r.aus.length, (r.aus || []).join(' | ')); pruefe('2 Schalter an: das kleinste Hindernis zuerst, dann die meisten Stunden', !r.fehler && !r.an.length, (r.an || []).join(' | ')); pruefe('3 Der Grund ist ein ganzer Satz', !r.fehler && !r.satz.length, (r.satz || []).join(' | '));
  pruefe('5 Fehlt vorn ein Bett, steht mit dem Schalter ein anderer vorn und der Grund sagt es ; ohne Schalter ändert sich nichts', !r.fehler && r.bett > 0 && r.grund === r.bett && !r.gleich.length, (r.gleich || []).join(' | '));
  const v = await js(() => { act('modus:1'); return document.getElementById('tafelR').textContent; }); pruefe('4 Im Verlauf steht nie „von das“', !/\bvon (das|der Zwilling|die)\b/.test(v), (/.{20}\bvon (das|der Zwilling|die)\b.{10}/.exec(v) || [''])[0]);
});
