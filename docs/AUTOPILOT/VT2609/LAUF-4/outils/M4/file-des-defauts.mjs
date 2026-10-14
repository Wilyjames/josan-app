// ============================================================
//  M4 · LA FILE DES DÉFAUTS — l'outil qui range CHAQUE geste FAIL du banc.
//
//  POURQUOI UN OUTIL ET PAS UNE LISTE À LA MAIN. Le banc a rendu 2 579 gestes
//  FAIL sur les 28 jours. Un geste FAIL n'a pas une cause : il en a de une à
//  huit (un contrôle en échec, une issue qui ne tient pas, une lecture qui ne
//  trouve rien). Rangé à la main, l'un des 2 579 se perd, et c'est toujours
//  celui qui portait de l'argent. L'outil lit les 28 `BEWEIS-BANC-*.jsonl`,
//  éclate chaque geste en CAUSES, donne à chaque cause son défaut (`D-…`), et
//  rend la liste des gestes dont une cause N'A PAS de défaut : c'est ce
//  nombre-là — et lui seul — qui doit tomber à zéro.
//
//  CE QU'IL NE FAIT PAS. Il ne juge rien. Les verdicts vivent dans la table
//  DEFAUTS ci-dessous, chacun avec sa preuve, et c'est M4 qui les écrit après
//  les avoir mesurés. L'outil ne fait que l'arithmétique et le rangement.
//
//  COMMENT LE JOUER (depuis la racine du dépôt) :
//    node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs
//  Il écrit `BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl` (une ligne par geste FAIL) et
//  dit au code de sortie nu s'il reste un geste non rangé (0 = zéro reste).
// ============================================================
import fs from 'node:fs';
import path from 'node:path';

const RACINE = path.resolve(import.meta.dirname, '../../../../../..');
const LAUF4 = path.join(RACINE, 'docs/AUTOPILOT/VT2609/LAUF-4');

// ---- 1. LES CAUSES D'UN GESTE FAIL ------------------------------------
// Un geste FAIL porte : les contrôles du Gate Sweep en échec, l'issue qui ne
// tient pas (`ergebnis.erwartet` ≠ `ergebnis.erhalten`), les lectures d'écran
// qui ne trouvent pas, les valeurs qui ne collent pas. Si rien de tout cela,
// le motif du geste est la cause.
export function causesDe(o) {
  const erg = o.ergebnis || {};
  const accepte = erg.erhalten === 'ok';
  const tor = o.tor || '(sans porte)';
  const cs = [];
  for (const k of (o.kontrollen || [])) if (k.verdict !== 'PASS')
    cs.push({ typ: 'KONTROLLE', fam: k.kontrolle, verdict: k.verdict, accepte, motif: k.motif, mesure: k.mesure, tor });
  if (erg.erwartet != null && erg.erhalten != null && erg.erwartet !== erg.erhalten)
    cs.push({ typ: 'ISSUE', fam: erg.erwartet + '->' + erg.erhalten, accepte, motif: erg.motif, motifErwartet: erg.motifErwartet, tor });
  for (const x of (o.lesen || [])) if (x.ok === false)
    cs.push({ typ: 'LESEN', fam: (x.schirm || '?') + '#' + (x.anker || '?'), accepte, motif: x.motif || (x.balisage || {}).motif, balisage: x.balisage, tor });
  for (const x of (o.werte || [])) if (x.ok === false)
    cs.push({ typ: 'WERTE', fam: String(x.was), accepte, motif: x.motif, tor });
  if (!cs.length) cs.push({ typ: 'AUTRE', fam: '-', accepte, motif: o.motif, tor });
  return cs;
}

// ---- 2. LE RANGEMENT : une cause → un défaut de la table ---------------
const a = (s) => String(s == null ? '' : s);
export function defautDe(c, o) {
  const m = a(c.motif), me = a(c.motifErwartet);
  // Les contrôles joués sur un geste que la porte a REFUSÉ : rien n'a été
  // écrit, donc le contrôle juge le vide. Deux exceptions nommées, qui ne
  // sont pas du vide et se rangent ailleurs.
  if (c.typ === 'KONTROLLE' && !c.accepte) {
    const mes = c.mesure || {};
    if (c.fam === 'WRONG ACTOR' && mes.ergebnis === 'ok') return 'D-TORBEREICH';
    if (c.fam === 'CLOSED MONTH' && Array.isArray(mes.geschrieben) && mes.geschrieben.length) return 'D-REGISTRE-M2';
    return 'D-CONTROLE-SUR-REFUS';
  }
  if (c.typ === 'ISSUE') {
    if (c.fam === 'refus->ok' && /nicht schreiben/.test(me)) {
      const lrr = (o.kontrollen || []).find((k) => k.kontrolle === 'LIVE RIGHT REMOVED');
      if (lrr && lrr.verdict === 'FAIL') return 'D-TORBEREICH';
      return 'D-DREHBUCH-RECHT-ENTZOGEN';
    }
  }
  if (c.typ === 'KONTROLLE' && c.accepte) {
    if (c.fam === 'DOUBLE CLICK' || c.fam === 'IDEMPOTENCE') return 'D-DC-IDEM';
    if (c.fam === 'AUDIT' && c.tor === 'planungRepository.writeWeekZusammengefuehrt') return 'D-AUDIT-FUSION';
    if (c.fam === 'AUDIT' && / au nom de /.test(m)) return 'D-AUDIT-LIBELLE';
    if (c.fam === 'LIVE RIGHT REMOVED') return 'D-TORBEREICH';
    if (c.fam === 'WRONG ACTOR') return 'D-TORBEREICH';
  }
  return null; // pas encore rangé : M4 doit l'instruire
}

// ---- 3. LA COURSE ------------------------------------------------------
function main() {
  const files = fs.readdirSync(LAUF4).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
  const lignes = []; const parDefaut = new Map(); const reste = new Map();
  let nFail = 0, nRange = 0;
  for (const f of files) for (const l of fs.readFileSync(path.join(LAUF4, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.verdict !== 'FAIL') continue;
    nFail++;
    const cs = causesDe(o);
    const rang = cs.map((c) => ({ typ: c.typ, fam: c.fam, defaut: defautDe(c, o), motif: a(c.motif).slice(0, 180) }));
    const manque = rang.filter((x) => !x.defaut);
    if (!manque.length) nRange++;
    for (const x of rang) {
      if (x.defaut) parDefaut.set(x.defaut, (parDefaut.get(x.defaut) || 0) + 1);
      else { const k = x.typ + ' | ' + (x.typ === 'KONTROLLE' ? x.fam : '-'); reste.set(k, (reste.get(k) || 0) + 1); }
    }
    lignes.push({ id: o.id, tag: o.tag, tor: o.tor || null, accepte: (o.ergebnis || {}).erhalten === 'ok',
      defauts: [...new Set(rang.map((x) => x.defaut).filter(Boolean))].sort(),
      nonRange: manque.map((x) => ({ typ: x.typ, fam: x.fam, motif: x.motif })) });
  }
  fs.writeFileSync(path.join(LAUF4, 'BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl'),
    lignes.map((x) => JSON.stringify(x)).join('\n') + '\n');
  console.log('gestes FAIL lus          = ' + nFail);
  console.log('gestes entièrement rangés = ' + nRange);
  console.log('gestes NON rangés         = ' + (nFail - nRange));
  console.log('--- causes par défaut ---');
  for (const [k, v] of [...parDefaut.entries()].sort((x, y) => y[1] - x[1])) console.log(String(v).padStart(6) + '  ' + k);
  if (reste.size) { console.log('--- causes SANS défaut (à instruire) ---');
    for (const [k, v] of [...reste.entries()].sort((x, y) => y[1] - x[1])) console.log(String(v).padStart(6) + '  ' + k); }
  process.exitCode = nFail === nRange ? 0 : 1;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
