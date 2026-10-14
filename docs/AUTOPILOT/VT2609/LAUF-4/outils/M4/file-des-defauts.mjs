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
  const aufruf = o.aufruf || {};
  const sansObjet = aufruf.modus === 'objet' && !aufruf.objekt;
  const rechtEntzogen = /\|recht-entzogen\|/.test(a(o.id));

  // ① LA GARDE DE RÔLE QUI N'A JAMAIS ÉTÉ INTERROGÉE (mesuré le 14.10, cloud).
  //    Le retrait du droit est un GESTE du Drehbuch (`kontrollen.mjs:876`,
  //    famille `rechte-entzug`), et sa porte `rechte.schreibrechtSetzen` vit
  //    dans l'écran (`src/legacy/App.jsx:18205`, RECHTE_HERKUNFT). Au banc il
  //    est NICHT_SPIELBAR 47 fois sur 47 : le droit n'est jamais retiré, et
  //    les gestes `recht-entzogen` sont joués par un profil qui le tient
  //    encore. TOUTE cause portée par un tel geste a cette seule origine.
  if (rechtEntzogen || /nicht schreiben/.test(me) || /refus attendu pour . Keine Berechtigung/.test(m)) {
    const lrr = (o.kontrollen || []).find((k) => k.kontrolle === 'LIVE RIGHT REMOVED');
    if (c.typ === 'KONTROLLE' && c.fam === 'LIVE RIGHT REMOVED' && c.verdict === 'FAIL') return 'D-TORBEREICH';
    if (lrr && lrr.verdict === 'FAIL' && c.typ === 'ISSUE') return 'D-TORBEREICH';
    return 'D-DREHBUCH-RECHT-ENTZOGEN';
  }

  // ② CE QUE SEUL L'ÉCRAN PEUT REFUSER. `MA_ANSICHT_SPERRWORT`
  //    (`src/lib/roles.js:786`) est le mot d'un écran en VUE EMPRUNTÉE :
  //    aucune porte de magasin ne lit ce mode. L'attente est inatteignable.
  if (/Nur-Ansicht/.test(me) || /Nur-Ansicht/.test(m) || /Vue empruntée/.test(me)) return 'D-DREHBUCH-ECRAN';

  // ③ L'ATTENTE PORTE ENCORE SON GABARIT : « Kollision: {key} », « Monat {m} ».
  //    Aucun message de l'app ne peut l'égaler, quel que soit son comportement.
  if (/\{[A-Za-zéç]+\}/.test(me)) return 'D-DREHBUCH-GABARIT';

  // ④ L'ATTENTE EST UNE DESCRIPTION, pas le message de la porte — ou l'aveu
  //    de K4 que le refus n'existe pas dans la source.
  if (/refus introuvable dans la source|le plan refuse|ce jour :|et nomme le/.test(me)) return 'D-DREHBUCH-DESCRIPTION';

  // ⑤ L'ATTENTE EST UN CODE DE REGISTRE, pas une phrase (« ohne_grund »).
  if (me && /^[a-z0-9_]+$/.test(me.trim())) return 'D-DREHBUCH-CODE';

  // ⑥ UN CONTRÔLE QUE SON PROPRE REGISTRE DÉCLARE INJOUABLE. Ce n'est pas un
  //    défaut : c'est un code du registre (RN, GN, DN, PN, L), ou un droit
  //    inretirable (`unentziehbar`), ou un geste sans effet d'état. Seule
  //    exception : « domaine de la garde inconnu », qui EST le défaut de
  //    `torBereich`.
  if (c.typ === 'KONTROLLE' && c.verdict !== 'FAIL') {
    if (/domaine de la garde inconnu/.test(m)) return 'D-TORBEREICH';
    return 'D-CONTROLE-INJOUABLE';
  }

  // Les contrôles joués sur un geste que la porte a REFUSÉ : rien n'a été
  // écrit, donc le contrôle juge le vide. Deux exceptions nommées, qui ne
  // sont pas du vide et se rangent ailleurs.
  if (c.typ === 'KONTROLLE' && !c.accepte) {
    const mes = c.mesure || {};
    if (c.fam === 'WRONG ACTOR' && mes.ergebnis === 'ok') return 'D-TORBEREICH';
    if (c.fam === 'CLOSED MONTH' && Array.isArray(mes.geschrieben) && mes.geschrieben.length) return 'D-REGISTRE-M2';
    return 'D-CONTROLE-SUR-REFUS';
  }

  if (c.typ === 'KONTROLLE' && c.accepte) {
    if (c.fam === 'DOUBLE CLICK' || c.fam === 'IDEMPOTENCE') return 'D-DC-IDEM';
    if (c.fam === 'AUDIT' && c.tor === 'planungRepository.writeWeekZusammengefuehrt') return 'D-AUDIT-FUSION';
    if (c.fam === 'AUDIT' && / au nom de /.test(m)) return 'D-AUDIT-LIBELLE';
    if (c.fam === 'AUDIT' && /rolle|Rolle/.test(m)) return 'D-AUDIT-ROLE';
    if (c.fam === 'AUDIT') return 'D-AUDIT-MOTIF';
    if (c.fam === 'LIVE RIGHT REMOVED' || c.fam === 'WRONG ACTOR') return 'D-TORBEREICH';
    if (c.fam === 'NOTIFICATION' && /aucun avis/.test(m)) return 'D-NOTIF-AUCUN-AVIS';
    if (c.fam === 'NOTIFICATION' && /N0/.test(m)) return 'D-NOTIF-N0';
    if (c.fam === 'NOTIFICATION') return 'D-NOTIF-REFUS-AVIS';
    if (c.fam === 'CLOSED MONTH') return 'D-CLOSED-MONTH';
    if (c.fam === 'MISSING REASON') return 'D-MISSING-REASON';
    if (c.fam === 'RÜCKWEG') return 'D-RUECKWEG';
    if (c.fam === 'STALE VERSION/CAS') return 'D-STALE-VERSION';
    if (c.fam === 'GOOD ACTOR') return 'D-GOOD-ACTOR';
  }

  // ⑦ LA PORTE A ÉTÉ APPELÉE À VIDE. `aufruf.modus = "objet"` veut dire que le
  //    banc construit l'appel à partir d'UN OBJET DU MONDE ; quand
  //    `aufruf.objekt` est nul, l'appel part quand même, sans ses arguments.
  //    La porte répond alors ce qu'elle doit : « X nicht gefunden » (355),
  //    « X ist Pflicht » (170), un autre refus (260) — ou elle casse sur un
  //    argument absent (33 TypeError). Rien de cela ne mesure l'app.
  if (sansObjet) {
    if (/is not a function|is not iterable|Cannot read properties|Cannot destructure|undefined is not|null is not/.test(m))
      return 'D-PORTE-CASSE-A-VIDE';
    return 'D-APPEL-SANS-OBJET';
  }

  // ⑧ UNE LECTURE D'ÉCRAN QUE LE BANC N'A PAS RENDU. Le lecteur l'écrit
  //    lui-même dans son balisage : `gerendert: false, fehler: false` —
  //    « écran « X » non rendu en balisage au banc ». Un écran non rendu ne se
  //    juge pas : c'est exactement ce que la vérification de VALEUR du même
  //    geste fait déjà, en s'abstenant par `fuerEcran` (« valeur à relire à
  //    l'écran »). La lecture, elle, rend un verdict. Mesuré : 262 causes.
  if (c.typ === 'LESEN' && c.balisage && c.balisage.gerendert === false && c.balisage.fehler === false)
    return 'D-ECRAN-NON-RENDU';

  // ⑨ LES LECTURES QUE LE GESTE LUI-MÊME REND IMPOSSIBLES.
  if (c.typ === 'LESEN' && /aucun maId dans le geste/.test(m)) return 'D-GESTE-SANS-MAID';
  if (c.typ === 'LESEN' && /balisage : ancre/.test(m)) return 'D-ANCRE-ABSENTE';

  // ⑩ LE MOIS EST DÉJÀ CLOS AU BANC. Le geste attend « ok » et la porte refuse
  //    « Büro-Monat … ist geschlossen » : le monde du banc démarre avec le mois
  //    fermé, ou le Drehbuch joue l'entrée après la clôture. Le registre le dit
  //    ailleurs de lui-même : « le mois 2026-11 ne se clôt pas au banc : Monat
  //    ist bereits geschlossen ». Ce n'est pas la porte qui se conduit mal.
  if (c.typ === 'ISSUE' && /ist geschlossen|abgeschlossen/.test(m)) return 'D-MONDE-MOIS-CLOS';

  // ⑪ CE QUI RESTE EST UN CANDIDAT DÉFAUT D'APP, et il part chez le
  //    propriétaire de son domaine. Le geste a porté un OBJET RÉEL, la porte a
  //    répondu, et c'est la relecture ou l'issue qui ne tient pas. Chacun de
  //    ces codes dit à son propriétaire QUOI mesurer d'abord (file des
  //    défauts, famille 3) : un banc rouge, puis la correction, puis le vert.
  if (c.typ === 'LESEN' && /statut lu/.test(m)) return 'D-APP-STATUT-NON-REPRIS';
  if (c.typ === 'LESEN' || c.typ === 'WERTE') return 'D-APP-ECRAN-SANS-LIGNE';
  if (c.typ === 'ISSUE') return 'D-APP-ISSUE-A-INSTRUIRE';
  if (c.typ === 'AUTRE') return 'D-APP-MOTIF-A-INSTRUIRE';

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
