// Sonde C.rel-m4 : les gestes rangés D-DREHBUCH-ENTREE-REFUSEE au rejeu K2, groupés par motif de refus.
import fs from 'node:fs'; import path from 'node:path';
const [,, racine] = process.argv;
const L4 = path.join(racine, 'docs/AUTOPILOT/VT2609/LAUF-4');
const { defautDe, causesDe } = await import(path.join(L4, 'outils/M4/file-des-defauts.mjs'));
const par = new Map(); const ex = new Map();
for (const f of fs.readdirSync(L4).filter((x) => /^BEWEIS-BANC-.*\.jsonl$/.test(x)).sort())
  for (const l of fs.readFileSync(path.join(L4, f), 'utf8').split('\n')) {
    if (!l.trim()) continue; let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.verdict !== 'FAIL') continue;
    for (const c of causesDe(o)) if (defautDe(c, o) === 'D-DREHBUCH-ENTREE-REFUSEE') {
      const k = String(c.motif || '').replace(/\d[\d.,:-]*/g, '#').slice(0, 110);
      par.set(k, (par.get(k) || 0) + 1); if (!ex.has(k)) ex.set(k, `${o.id}`);
    }
  }
const t = [...par].sort((a, b) => b[1] - a[1]);
console.log('total', t.reduce((s, x) => s + x[1], 0), 'motifs', t.length);
for (const [k, n] of t) console.log(String(n).padStart(4), k, ' ‖ ', ex.get(k));
