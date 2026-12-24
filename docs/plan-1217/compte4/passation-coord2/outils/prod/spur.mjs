// Wo stehen die gemeldeten Begriffe? Ausgabe ohne den Begriff selbst: Quelldatei, Zeile, Umgebung mit ‹W›.
import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path';
const [,, datei, wurzel, ...hashes] = process.argv;
const kurz = s => crypto.createHash('sha256').update('anonym|' + s).digest('hex').slice(0, 8);
const t = fs.readFileSync(datei, 'utf8'), W = new Map();
for (const m of t.matchAll(/[\p{L}\p{N}][\p{L}\p{N}.'’-]*/gu)) { const h = kurz(m[0]); if (hashes.includes(h)) W.set(m[0], h); }
// auch Wendungen aus mehreren Wörtern: über die Begriffsliste
const B = JSON.parse(fs.readFileSync(path.join(wurzel, 'anonym/echt-begriffe.json'), 'utf8'));
for (const l of [B.bau, B.projekt, B.kunde, B.adresse, B.bauwort, B.bauwortOrig]) for (const x of l || []) for (const v of [x, x.toLowerCase()]) if (hashes.includes(kurz(v))) W.set(v, kurz(v));
console.log('gefunden:', [...W.values()].join(' '), '· Längen', [...W.keys()].map(w => w.length).join(' '));
const quellen = fs.readFileSync(path.join(wurzel, 'reihenfolge.txt'), 'utf8').split('\n').map(z => z.trim().replace(/^!/, '').trim()).filter(z => z && !z.startsWith('#') && fs.existsSync(path.join(wurzel, z)));
const mehr = ['bauen.py', 'module.json', '/tmp/claude-0/s/431028195639/scratchpad/maq/stadt.json'];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const [w, h] of W) {
  const rx = new RegExp('(?<![\\p{L}\\p{N}])' + esc(w) + '(?![\\p{L}\\p{N}])', 'gu'); let n = 0;
  for (const q of [...quellen, ...mehr]) { const p = q.startsWith('/') ? q : path.join(wurzel, q); if (!fs.existsSync(p)) continue; const z = fs.readFileSync(p, 'utf8').split('\n');
    z.forEach((zeile, i) => { for (const m of zeile.matchAll(rx)) { n++; const a = Math.max(0, m.index - 70), e = Math.min(zeile.length, m.index + w.length + 70); console.log('#' + h, path.basename(q) + ':' + (i + 1), '…' + (zeile.slice(a, m.index) + '‹W›' + zeile.slice(m.index + w.length, e)).replace(/\s+/g, ' ') + '…'); } }); }
  if (!n) console.log('#' + h, 'in keiner Quelldatei als ganzes Wort gefunden');
}
