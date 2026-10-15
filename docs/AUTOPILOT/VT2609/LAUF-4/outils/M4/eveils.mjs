/**
 * M4 · LES ÉVEILS — un contrôle qui s'allume entre deux relevés.
 *
 * DÉFINITION, écrite avant tout chiffre :
 *   Pour un même geste (même `id`) et un même contrôle, on compare le verdict
 *   du relevé A au verdict du relevé B.
 *     ÉVEIL      le contrôle était ABSENT ou `NICHT_SPIELBAR` en A, et il rend
 *                PASS ou FAIL en B. Son état d'avant ne mesurait RIEN.
 *     EXTINCTION l'inverse : il mesurait, il ne mesure plus.
 *   Et la question de D2, celle qui compte :
 *     SUSPECT    sur une ligne qui porte un ÉVEIL, un contrôle VOISIN qui passe
 *                de PASS à FAIL. Ce FAIL peut être la PREMIÈRE mesure vraie et
 *                non une régression — « le PASS d'avant ne mesurait rien ».
 *
 * Elle ne prouve pas qu'un FAIL suspect est innocent : elle dit où un PASS
 * d'avant n'avait pas le droit de servir de référence.
 *
 * USAGE : node eveils.mjs <dossier A> <dossier B>
 *   chaque dossier contenant des `BEWEIS-BANC-<jour>.jsonl`.
 *   A = le relevé le plus ANCIEN, B = le plus récent.
 */
import fs from 'node:fs';
import path from 'node:path';

const MUET = new Set(['NICHT_SPIELBAR', 'MONDE', 'FEHLER', undefined, null, '']);

function charger(dossier) {
  const m = new Map();
  const files = fs.readdirSync(dossier).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
  for (const f of files) for (const l of fs.readFileSync(path.join(dossier, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    const k = new Map();
    for (const c of (o.kontrollen || [])) k.set(c.kontrolle, c.verdict);
    m.set(o.id, { verdict: o.verdict, tor: o.tor, k });
  }
  return { m, jours: files.length };
}

function main() {
  const [dA, dB] = process.argv.slice(2);
  if (!dA || !dB) { console.log('USAGE : node eveils.mjs <dossier A> <dossier B>'); process.exitCode = 2; return; }
  const A = charger(dA), B = charger(dB);
  console.log('A = ' + dA + '   (' + A.jours + ' jours, ' + A.m.size + ' gestes)');
  console.log('B = ' + dB + '   (' + B.jours + ' jours, ' + B.m.size + ' gestes)');
  const communs = [...A.m.keys()].filter((id) => B.m.has(id));
  console.log('gestes présents dans LES DEUX = ' + communs.length);

  const eveils = new Map(), extinctions = new Map();
  const suspects = [];
  for (const id of communs) {
    const a = A.m.get(id), b = B.m.get(id);
    const familles = new Set([...a.k.keys(), ...b.k.keys()]);
    const reveilles = [];
    for (const f of familles) {
      const va = a.k.get(f), vb = b.k.get(f);
      const aMuet = MUET.has(va), bMuet = MUET.has(vb);
      if (aMuet && !bMuet) { eveils.set(f, (eveils.get(f) || 0) + 1); reveilles.push(f + ' ' + (va || 'ABSENT') + '→' + vb); }
      else if (!aMuet && bMuet) extinctions.set(f, (extinctions.get(f) || 0) + 1);
    }
    if (!reveilles.length) continue;
    for (const f of familles) {
      if (a.k.get(f) === 'PASS' && b.k.get(f) === 'FAIL')
        suspects.push({ id, tor: b.tor, voisin: f, eveils: reveilles });
    }
  }
  const tot = (m) => [...m.values()].reduce((x, y) => x + y, 0);
  console.log('\nÉVEILS      (muet → mesuré) = ' + tot(eveils));
  for (const [k, v] of [...eveils].sort((x, y) => y[1] - x[1])) console.log('   ' + String(v).padStart(4) + '  ' + k);
  console.log('EXTINCTIONS (mesuré → muet) = ' + tot(extinctions));
  for (const [k, v] of [...extinctions].sort((x, y) => y[1] - x[1])) console.log('   ' + String(v).padStart(4) + '  ' + k);
  console.log('\nSUSPECTS — PASS→FAIL sur une ligne qui porte un éveil = ' + suspects.length);
  const parVoisin = new Map();
  for (const s of suspects) parVoisin.set(s.voisin, (parVoisin.get(s.voisin) || 0) + 1);
  for (const [k, v] of [...parVoisin].sort((x, y) => y[1] - x[1])) console.log('   ' + String(v).padStart(4) + '  ' + k);
  console.log('--- les suspects, nommés ---');
  for (const s of suspects.slice(0, 60))
    console.log('   ' + s.voisin.padEnd(22) + ' PASS→FAIL   ' + s.id + '\n        éveil(s) sur la même ligne : ' + s.eveils.join(' ; '));
  if (suspects.length > 60) console.log('   … et ' + (suspects.length - 60) + ' autres');
}
main();
