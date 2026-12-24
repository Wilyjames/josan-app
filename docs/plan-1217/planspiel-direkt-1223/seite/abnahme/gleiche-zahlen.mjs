// Gleicher Name, gleiche Zahl: Diese Sammlung liest vom BILDSCHIRM, was die Ansichten der Stadt sagen (offen, zu retten, bleibt offen, Personen, Fahrzeuge, Betten, Kosten), und stellt es nebeneinander.
// Sie rechnet nichts nach und liest keine inneren Werte: Verglichen wird, was ein Mensch liest. Benutzt von test-64 (Muster) und gleiche-zahlen-lage.mjs (dieselbe Welt, Stadt gegen Lage und Wochenplan).
/** Stunden aus „67 Std. 30 Min.“, „67,5 Std.“, „1.777,5 Std.“ */
export const std = t => { const m = /(\d[\d.]*(?:,\d+)?)\s*Std\.?(?:\s*(\d+)\s*Min)?/.exec(String(t || '')); return m ? Math.round((parseFloat(m[1].replace(/\./g, '').replace(',', '.')) + (m[2] ? +m[2] / 60 : 0)) * 10) / 10 : null; };
const S = '(\\d[\\d.]*(?:,\\d+)?\\s*Std\\.?(?:\\s*\\d+\\s*Min\\.?)?)', R = t => new RegExp(t.replace(/STD/g, S).replace(/ZAHL/g, '(\\d+)').replace(/EURO/g, '(\\d[\\d.]*(?:,\\d+)?\\s*€)'));
const zahl = t => parseFloat(String(t).replace(/\./g, '').replace(',', '.'));
/** Die Ansichten: wie man hinkommt, wo der Text steht, welcher Satz welche Zahl trägt. [Name der Zahl, Muster] ; der erste Treffer gilt, kein Treffer heißt: Diese Ansicht nennt die Zahl gerade nicht. */
export const ANSICHTEN = [
  { ort: 'Jetzt › Die Woche in Zahlen', gehe: ['modus:0', 'uebHin:w'], wo: '#ueb-w', l: [['offen ab jetzt', 'STD offen (?:ab jetzt )?von'], ['Stunden der Woche', 'offen (?:ab jetzt )?von STD dieser Woche'], ['zu retten', 'davon STD zu retten'], ['bleibt offen', 'Bleibt offen, auch mit de[mn] besten (?:Plan|Vorschlägen)[\\s\\S]*?\\n(?=\\d)STD(?=\\n)']] },
  { ort: 'Jetzt › Die Woche in Zahlen › Schon vorbei', gehe: ['modus:0', 'uebK:luecke:0'], wo: '#fenster', l: [['offen, schon vorbei', 'Schon vorbei\\s*STD']] },
  { ort: 'Vom Ziel her', gehe: ['modus:2', 'sim:1'], wo: '#tafelR', l: [['offen ab jetzt', 'STD sind offen\\.'], ['offen ab jetzt', 'STD\\s*\\n\\s*ab jetzt offen'], ['zu retten', 'rettet (?:bis zu )?STD'], ['möglich, vor der Anfahrt', 'ab jetzt offen\\s*STD\\s*möglich'], ['ohne Vorschlag', 'Rest: STD in'], ['Personen, die einspringen', 'ZAHL Person(?:en)? spring']] },
  { ort: 'Vom Ziel her › Zahlen unten', gehe: ['modus:2', 'sim:1'], wo: '#werte', l: [['zu retten', 'Möglich\\s*(?:bis zu )?STD']] },
  { ort: 'Geht es auf?', gehe: ['modus:2', 'sim:2'], wo: '#tafelR', l: [['offen ab jetzt', 'STD sind ab jetzt offen'], ['möglich, vor der Anfahrt', 'ab jetzt offen\\s*STD\\s*möglich'], ['ohne Vorschlag', 'Rest: STD in'], ['Stunden der Woche', 'von STD dieser Woche sind besetzt'], ['besetzt', 'STD\\s*von \\S+ Std\\.(?: \\d+ Min\\.)? dieser Woche sind besetzt'], ['offen, schon vorbei', 'davon STD schon vorbei'], ['Personen, die einspringen', 'Bester Plan für die offenen Stunden: ZAHL Person'], ['Fahrzeuge, die wechseln', 'Bester Plan für die offenen Stunden:[^\\n]*?ZAHL Fahrzeug'], ['Nächte ohne Bett', 'Betten: ZAHL N[aä]cht']] },
  { ort: 'Geht es auf? › Zahlen unten', gehe: ['modus:2', 'sim:2'], wo: '#werte', l: [['besetzt', 'Gedeckt\\s*STD'], ['Stunden der Woche', 'Gedeckt\\s*\\S+ Std\\.\\s*/\\s*STD'], ['offen ab jetzt', 'Offen ab jetzt\\s*STD']] },
  { ort: 'Geht es auf? › Jede Baustelle', gehe: ['modus:2', 'sim:2'], js: () => { const l = [...document.querySelectorAll('#tafelR button.wahl[data-offen]')]; return l.length && l.every(e => e.dataset.offen !== '') ? l.reduce((n, e) => n + +e.dataset.offen, 0) / 60 : null; }, name: 'offen ab jetzt' },
  { ort: 'Bester Plan', gehe: ['modus:2', 'sim:3', 'wert:0'], wo: '#tafelR', l: [['offen ab jetzt', 'von STD, die ab jetzt offen'], ['zu retten', '(?:Bis zu )?STD von'], ['möglich, vor der Anfahrt', 'ab jetzt offen\\s*STD\\s*möglich'], ['ohne Vorschlag', 'Rest: STD in'], ['bleibt offen', 'STD bleiben offen\\.'], ['bleibt offen', 'der beste lässt STD offen'], ['Personen, die einspringen', 'ZAHL Person(?:en)? spring'], ['Fahrzeuge, die wechseln', 'ZAHL Fahrzeuge? wechsel'], ['Nächte ohne Bett', 'ZAHL Personenn[aä]cht\\w* ohne Bett'], ['Mehrkosten des besten Plans', 'Mehrkosten: (?:mindestens )?EURO']] },
  { ort: 'Bester Plan › Zahlen unten', gehe: ['modus:2', 'sim:3', 'wert:0'], wo: '#werte', l: [['zu retten', 'Zu retten\\s*(?:bis zu )?STD'], ['bleibt offen', 'Bleibt offen\\s*STD']] },
  { ort: 'Der Betrieb gerade', gehe: ['modus:0', 'uebHin:b'], wo: '#ueb-b', l: [['heute untergebracht', 'Heute untergebracht\\s*ZAHL'], ['Fahrzeuge mit Fahrer', 'Fahrzeuge unterwegs\\s*ZAHL']] },
  { ort: 'Unterkunft › Bedarf im Überblick', gehe: ['modus:0', 'ueb:betten:1'], wo: '#fenster', l: [['Bedarf an Betten zu klären', 'Bedarf zu klären\\s*ZAHL']] },
  { ort: 'Haus Unterkunft', gehe: ['modus:0', 'haus:unterkunft'], wo: '#tafelR', l: [['heute untergebracht', 'ZAHL Person(?:en)? (?:sind|ist) heute untergebracht'], ['Bedarf an Betten zu klären', 'Bei ZAHL Person(?:en)? ist der Bedarf zu klären']] },
  { ort: 'Haus Fuhrpark', gehe: ['modus:0', 'haus:fuhrpark'], js: () => { const r = HAUS.fuhrpark.r.find(x => /^Im Einsatz/.test(x[0])); return r && !r[9] ? r[3].length : null; }, name: 'Fahrzeuge mit Fahrer' },
  { ort: 'Kosten', gehe: ['modus:2', 'sim:5'], wo: '#tafelR', l: [['Mehrkosten des besten Plans', 'Bester Plan der Woche\\s*EURO']] },
];
/** Liest alle Ansichten. `js(f, a)` führt f in der Seite aus, `warte(ms)` wartet. → [{ name, ort, wert, satz }] */
export async function sammle(js, warte) {
  const aus = [];
  for (const a of ANSICHTEN) {
    for (const g of a.gehe) await js(g => act(g), g);
    for (let i = 0; i < 40; i++) { await warte(150); if (!(await js(() => /Wird gerechnet|wird neu gerechnet|wird gerechnet …|wird neu gesucht/.test(document.getElementById('tafelR').innerText)))) break; }
    if (a.js) { const w = await js(a.js); if (w != null) aus.push({ name: a.name, ort: a.ort, wert: Math.round(w * 10) / 10, satz: 'Summe der Baustellen' }); continue; }
    const t = await js(w => { const e = document.querySelector(w); return e ? e.innerText : ''; }, a.wo);
    for (const [name, m] of a.l) { const q = R(m).exec(t); if (!q) continue; aus.push({ name, ort: a.ort, wert: /STD/.test(m) ? std(q[1]) : zahl(q[1]), satz: q[0].replace(/\s+/g, ' ').slice(-90) }); }
    if (a.wo === '#fenster') await js(() => act('zu'));
  }
  return aus;
}
/* Geld darf an einem Ort auf ganze Euro gerundet stehen, Stunden nie */
const gleichViel = (a, b, name) => Math.abs(a - b) < .06 || (/kosten/i.test(name) && (Number.isInteger(a) || Number.isInteger(b)) && Math.round(a) === Math.round(b));
/** Je Name eine Zeile: alle Orte mit ihrer Zahl, und ob sie gleich sind. */
export const vergleiche = l => { const m = new Map(); for (const x of l) m.set(x.name, [...(m.get(x.name) || []), x]); return [...m].map(([name, o]) => ({ name, gleich: o.every(x => gleichViel(x.wert, o[0].wert, name)), orte: o })); };
