// Ein Wort, eine Zahl: „offen ab jetzt“, „zu retten“, „bleibt offen“, Personen, Fahrzeuge, Betten und Kosten sind in jeder Ansicht der Stadt dieselben. Gelesen wird der Bildschirm (gleiche-zahlen.mjs), nie ein innerer Wert.
//   PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-64-gleiche-zahlen.mjs
import { probe } from './lib.mjs'; import { sammle, vergleiche } from './gleiche-zahlen.mjs';
const gut = await probe('test-64-gleiche-zahlen', process.argv[2], async T => {
  for (let i = 0; i < 60 && !(await T.js(() => { try { const w = R.woche(); return !!w && !(w.gelesen && w.lage.d.off && !KOMB().length && !w.ohne); } catch (e) { return false; } })); i++) await T.p.waitForTimeout(500);
  const l = await sammle(T.js, ms => T.p.waitForTimeout(ms)), v = vergleiche(l);
  for (const q of v) T.pruefe(`„${q.name}“ ist überall dieselbe Zahl (${q.orte.length} ${q.orte.length === 1 ? 'Ort' : 'Orte'})`, q.gleich, q.orte.map(o => `${o.ort}: ${o.wert}`).join(' · '));
  T.pruefe('„offen ab jetzt“ steht an mindestens vier Orten (sonst prüft diese Probe nichts)', (v.find(q => q.name === 'offen ab jetzt') || { orte: [] }).orte.length >= 4, l.length + ' Zahlen gelesen');
  const w = n => ((v.find(q => q.name === n) || { orte: [] }).orte[0] || {}).wert, o = w('offen ab jetzt'), r = w('zu retten'), b = w('bleibt offen'); if (o != null && r != null && b != null) T.pruefe('offen = zu retten + bleibt offen', Math.abs(o - r - b) < .06, `${o} = ${r} + ${b}`);
});
process.exit(gut ? 0 : 1);
