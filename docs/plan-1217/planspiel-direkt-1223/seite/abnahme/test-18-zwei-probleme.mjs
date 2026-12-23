// Abnahme 18 · Mehrere Probleme auf einer Schicht (L14): was zurückkommt, wenn nur eins gelöst ist. Kein Browser: die Regel aus rechner.js, gegen Zahlen,
// die der Kern der App (simkern/lage.js) am 23.12. für dieselben Fälle gerechnet hat (3 Plätze zu 7,5 Std.; ein Problem wirklich aus der Welt genommen).
// Aufruf: node abnahme/test-18-zwei-probleme.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import assert from 'node:assert/strict';
const t = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'rechner.js'), 'utf8'), i = t.indexOf("const LEUTE = new Set("), j = t.indexOf('function schlank('); assert(i > 0 && j > i, 'Regel nicht gefunden');
const bau = new Function('L', 'Z', t.slice(i, j) + 'return einzelnGeloest'), L = x => (Array.isArray(x) ? x : []);
const frag = (teilbar, off, ...g) => bau(L, { welt: { engagements: [{ engagementId: 'a', teilbar, posten: [{ anzahl: 1 }, { anzahl: 2 }] }] } })({ schichtId: 'a', minuten: 1350, minutenOffen: off, gruende: g });
const P = { code: 'PERSON_FEHLT', text: '1 × Helfer fällt aus' }, N = { code: 'POSTEN_OFFEN', text: '1 × SiPo nicht besetzt' }, F = { code: 'FAHRZEUG_WEG', text: 'Fahrzeug fällt aus' }, zahl = r => r && [...r.je.map(x => x[1]), r.alle];
assert.deepEqual(zahl(frag(false, 1350, P, F)), [0, 0, 1350]); assert.deepEqual(zahl(frag(false, 1350, P, N)), [0, 0, 1350]);   // ein Team ist unteilbar
assert.deepEqual(zahl(frag(true, 1350, P, F)), [0, 900, 1350]); assert.deepEqual(zahl(frag(true, 900, P, N)), [450, 450, 900]);   // teilbar: ohne Fahrzeug fährt niemand, ohne eine Person fehlt nur ihr Platz
assert.equal(frag(false, 1350, P), null); assert.equal(frag(false, 900, P, F), null); assert.equal(frag(false, 0), null);   // ein Problem, oder die Regel trifft die Zahl des Kerns nicht: nichts behaupten
console.log('test-18: 7 von 7 erfüllt');
