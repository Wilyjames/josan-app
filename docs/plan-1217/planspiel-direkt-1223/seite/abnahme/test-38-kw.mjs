// Abnahme 38 · Die KW im Kopf der Stadt (KWH) ist die ISO-Woche, an jedem Tag von 2026 bis 2033.
//   node abnahme/test-38-kw.mjs
// Geprüft wird die Formel, wie sie in direkt-bauen.py steht, gegen eine zweite, unabhängige Rechnung. Vorher: 2027 an 362 Tagen eine Woche zu viel.
import { readFileSync } from 'node:fs';
const quelle = readFileSync(new URL('../direkt-bauen.py', import.meta.url), 'utf8');
const m = quelle.match(/KWH=(\(d=>\{.*?\}\)\(new Date\(TAGH\+'[^']+'\)\));/);
if (!m) { console.log('ROT  Die Formel KWH ist in direkt-bauen.py nicht gefunden'); process.exit(1); }
const kwh = new Function('TAGH', 'return ' + m[1]);
const soll = (t) => { const d = new Date(t + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 3 - (d.getUTCDay() + 6) % 7); let n = 1; const jahr = d.getUTCFullYear(); for (;;) { d.setUTCDate(d.getUTCDate() - 7); if (d.getUTCFullYear() !== jahr) return n; n++; } };
const falsch = [];
for (let z = Date.UTC(2026, 0, 1); z < Date.UTC(2034, 0, 1); z += 864e5) { const t = new Date(z).toISOString().slice(0, 10); if (kwh(t) !== soll(t)) falsch.push(`${t} : ${kwh(t)} statt ${soll(t)}`); }
console.log(falsch.length ? `ROT  ${falsch.length} Tage falsch, zuerst ${falsch.slice(0, 3).join(' ; ')}` : 'GRÜN jeder Tag von 2026 bis 2033');
process.exit(falsch.length ? 1 : 0);
