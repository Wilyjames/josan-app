// Die drei Datenblöcke der Seite in ihrer genauen Form, aus der ANONYMEN Fassung (V2 · 22.12.2026 23:00 · 010e7583; Nachweis: 1.258.293 Kontrollen, 0 Lecks).
//   node auspacken.mjs [ordner]     schreibt d1.json (haeuser), d2.json (rest), d3.json (zusatz)
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url)), AUS = path.resolve(process.argv[2] || HIER); fs.mkdirSync(AUS, { recursive: true });
/* Jünger als das Muster: Die App liefert zu jedem Fall mit einer Zahl auch seine Einträge (form/rest.js, li: [Name, daneben, Zustand, Sache]). Hier erfunden, genau so viele, wie der Titel zählt ; der Lohn bleibt ohne Liste, wie in der App. */
function mitListen(t) {
  const d = JSON.parse(t); for (const f of d.f || []) { const n = +((/\d+/.exec(f.ti || '') || [0])[0]); if (f.li || n < 2 || f.wer === 'lo' || (f.ob || []).length === n || !/fehlt|überfällig|Träger|warten auf die Prüfung|planbar|Nachweis|Stunden ohne|LV-Position|Auftrag/.test(f.ti + f.n)) continue; f.li = Array.from({ length: n }, (_, i) => ['Beispiel ' + (i + 1) + ': ' + f.n, f.sig || '', f.z === 'x' ? 'x' : 'w', -1]); }
  return JSON.stringify(d);
}
for (const k of ['d1', 'd2', 'd3']) { let t = zlib.inflateRawSync(Buffer.from(fs.readFileSync(path.join(HIER, k + '.b64'), 'utf8').trim(), 'base64')).toString('utf8'); if (k === 'd3') { const d = JSON.parse(t); if (d.bew && !d.bew.fahrtRegel) { d.bew.fahrtRegel = { kmh: 50, puffer: 15 }; t = JSON.stringify(d); }
  /* Jünger als das Muster: Die App vergleicht geschätzt und bezahlt (kosten/kostenWelt.js, vergleichFahrt und vergleichNacht). Hier erfunden. */
  if (d.kern && !d.kern.vergleich) { Object.assign(d.kern, { geldSicht: true, geldFehlt: [], vergleich: { fahrt: { n: 2, geschaetzt: 30, bezahlt: 27, abstand: -3, prozent: -10, ohneBeleg: 3, ohneSchaetzung: 1, je: [] }, nacht: { n: 0, geschaetzt: null, bezahlt: null, abstand: null, prozent: null, ohneBeleg: 1, ohneSchaetzung: 0, je: [] } } }); t = JSON.stringify(d); } }   // jünger als das Muster: der Bauer « bew » liefert die Regel der App mit (fahrgemeinschaft/fahrzeit.js)
  if (k === 'd2') t = mitListen(t);
  fs.writeFileSync(path.join(AUS, k + '.json'), t); console.log(k + '.json', Math.round(t.length / 1024) + ' KB', Object.keys(JSON.parse(t)).join(' ')); }
