// Stehen Beträge im öffentlichen Programm? Ausgabe nur als Form (Ziffern → 9), mit der Angabe, ob derselbe Betrag auch in den echten Daten steht.
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path';
const [,, ordner, daten, begriffe] = process.argv;
const B = JSON.parse(fs.readFileSync(begriffe, 'utf8')), G = new RegExp(B.geldRx.replace(/\(\?P</g, '(?<'), 'gu');
const P = JSON.parse(fs.readFileSync(daten, 'utf8')), roh = ['d1', 'd2', 'd3'].map(k => zlib.inflateRawSync(Buffer.from(P[k], 'base64')).toString('utf8')).join('\n');
const inDaten = new Set(); for (const m of roh.matchAll(G)) inDaten.add(m[0].replace(/\s+/g, ' '));
let n = 0, auch = 0; const formen = new Map();
for (const f of fs.readdirSync(ordner).filter(f => /\.(js|html|css|json)$/.test(f))) { const t = fs.readFileSync(path.join(ordner, f), 'utf8').replace(/base64,[A-Za-z0-9+/=]+/g, '');
  for (const m of t.matchAll(G)) { n++; const w = m[0].replace(/\s+/g, ' '), da = inDaten.has(w); if (da) auch++; const k = w.replace(/\d/g, '9') + (da ? '  ← steht auch in den Daten' : ''); formen.set(k, (formen.get(k) || 0) + 1); } }
console.log(n + ' Beträge im Programm, davon ' + auch + ' auch in den echten Daten ; Beträge in den Daten: ' + inDaten.size);
for (const [k, v] of [...formen].sort((a, b) => b[1] - a[1]).slice(0, 14)) console.log('  ' + v + '× ' + k);
