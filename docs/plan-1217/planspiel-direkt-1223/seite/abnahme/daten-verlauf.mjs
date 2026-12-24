// C4-LOTS-VILLE · 24.12.2026 — aus der erfundenen Lesung (daten-naechste.json) eine mit VERGANGENHEIT: Antworten, die in ihrer Woche kamen, zwölf gemessene Wochen, eine Vorhersage für diese Woche,
// gemeldete Fahrten zur Baustelle der Bezugsminute. Die erfundene Welt entsteht an einem Tag ; ohne das hat sie keine Geschichte, und die Proben 12, 13 und 21 haben nichts nachzurechnen. Kein echter Name, keine echte Zahl.
//   node abnahme/daten-verlauf.mjs <daten-naechste.json> <aus.json>
import fs from 'node:fs'; import zlib from 'node:zlib';
const [, , EIN, AUS] = process.argv, P = JSON.parse(fs.readFileSync(EIN, 'utf8')), auf = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); }, zu = o => zlib.deflateRawSync(Buffer.from(JSON.stringify(o)), { level: 9 }).toString('base64');
const o = auf(P.d3), plus = (t, n) => { const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, deT = t => t.split('-').reverse().join('.'), mh = o.kom.montagHeute, K = o.kom, A = o.zeit.antw;
/* Antworten: Sie kamen in ihrer Woche, nicht erst heute */
A.spaet = {}; A.spaetN = 0;
/* jede vierte Person sagte manchmal ab ; ihr Gedächtnis der letzten acht Wochen (ged.p.g8) wird aus denselben Zeilen neu gezählt */
Object.entries(A.p).forEach(([p, l], i) => { if (i % 4 === 1) l.forEach((e, x) => { if (x % 3 === 1 && e[1] >= 2) e[2] = Math.min(e[1] - 1, 2); }); const v = l.filter(q => A.wochen[q[0]] < mh).slice(-8), g = [v.length, 0, 0, 0, 0, 0]; v.forEach(q => { for (let j = 1; j <= 5; j++) g[j] += q[j]; }); if (o.ged.p[p]) o.ged.p[p].g8 = g; });
/* ein Ablauf „Ersatz“, dessen Schritt der Autopilot ausführen darf: Obergrenze 4 statt 1 */
for (const q of Object.values(o.ged.auto.fall)) if (q[0] === 'd1_app_ersatz_kette') q[6] = 4;
/* zwölf Wochen Kette, die ersten vier Bahnhöfe gemessen, jede am Montag danach festgehalten */
for (let n = 1; n <= 12; n++) { const w = plus(mh, -7 * n); K.kette = K.kette.filter(q => q[0] !== w); for (let g = 1; g <= 7; g++) K.kette.push([w, g, g <= 4 ? 460 - 5 * g + 6 * (n % 4) : null]); K.erst[w] = plus(w, 7) + 'T00:00'; } K.kette.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]));
/* die Vorhersage für diese Woche, am Freitag davor geschrieben */
K.fest = [[mh, 1, 452, plus(mh, -3) + 'T17:22'], [mh, 2, 447, plus(mh, -3) + 'T17:22'], [mh, 3, 440, plus(mh, -3) + 'T17:22']];
o.ged.vor.prognose = K.fest.map(q => [deT(q[0]), q[1], q[2], deT(plus(mh, -3)) + ', 17:22']);
/* gemeldete Fahrten zur Baustelle der Bezugsminute: 12, 45 und 130 km einfach */
const b = o.bew.schicht.bs, km = [12, 45, 130]; o.kern.km = (o.kern.km || []).filter(q => q[1] !== b).concat(km.map((x, i) => ['p' + (o.kern.p.length - 1 - i), b, x])); o.bew.bett = { ...o.bew.bett, fahrten: km.map((x, i) => ({ ...((o.bew.bett.fahrten || [])[0] || {}), obj: o.bew.schicht.obj[0], km: x * 2 })) };
fs.writeFileSync(AUS, JSON.stringify({ d1: P.d1, d2: P.d2, d3: zu(o) })); console.log('Verlauf geschrieben');
