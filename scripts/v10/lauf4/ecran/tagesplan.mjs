// ============================================================
//  LAUF 4 · K9 · L'ORDRE DES GESTES D'UN JOUR (Wortlaut 540).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3 et §4.2.
//  Le joueur de l'écran lit LE MÊME Drehbuch que le banc, par `liesDrehbuch`
//  (scripts/v10/lauf4/geste-schema.mjs), réunit les fichiers d'un jour et les
//  ordonne par `uhr`, puis par `nach`. Ce module est pur : il ne joue rien,
//  n'ouvre aucun navigateur, ne touche ni réseau ni base.
//
//  LA RÈGLE DE L'ORDRE, écrite une fois :
//    1. l'heure de l'horloge du test (`uhr`) d'abord ;
//    2. à heure égale, un geste vient après chacun de ceux que son `nach`
//       nomme (ordre topologique) ; un cycle est une faute nommée, jamais un
//       ordre deviné ;
//    3. à heure égale et sans dépendance, l'ordre des sources de QUELLEN
//       (v3, woche3, stoerung, kontrolle, regression, deckung), puis le rang
//       dans le fichier : l'histoire avant les essais, et un ordre stable d'un
//       jeu à l'autre.
//  Un `nach` qui renvoie à un geste d'un autre jour est déjà joué (ou ne l'est
//  pas : le joueur le saura par le BEWEIS de ce jour-là) ; il n'ordonne rien ici.
// ============================================================
import { liesDrehbuch, QUELLEN, DREHBUCH_DIR, FENSTER, WINTERTAGE } from "../geste-schema.mjs";

const RANG_QUELLE = new Map(QUELLEN.map((q, i) => [q, i]));

/**
 * Ordonne les gestes d'UN jour. Rend { plan, fehler } : `plan` est la liste
 * ordonnée, `fehler` les fautes d'ordre (cycle, tag étranger).
 * @param {object[]} gesten  les gestes déjà lus (tous jours confondus ou non)
 * @param {string} tag       AAAA-MM-JJ
 */
export function ordneTag(gesten, tag) {
  const fehler = [];
  const vomTag = [];
  (gesten || []).forEach((g, i) => { if (g && g.tag === tag) vomTag.push({ g, i }); });
  const clef = ({ g, i }) => [g.uhr || "", RANG_QUELLE.has(g.quelle) ? RANG_QUELLE.get(g.quelle) : 99, i];
  const vergleiche = (a, b) => {
    const x = clef(a), y = clef(b);
    for (let k = 0; k < x.length; k++) {
      if (x[k] < y[k]) return -1;
      if (x[k] > y[k]) return 1;
    }
    return 0;
  };
  vomTag.sort(vergleiche);
  const parId = new Map(vomTag.map((e) => [e.g.id, e]));
  // Kahn, appliqué à tout le jour : une arête vor -> nach n'existe que si les
  // deux gestes sont du jour. Le plus petit prêt (selon `vergleiche`) sort
  // d'abord ; comme `nach` ne renvoie jamais à un geste plus tardif (le schéma
  // le refuse), l'ordre par heure est conservé.
  const offen = new Map(vomTag.map((e) => [e.g.id, 0]));
  const folger = new Map(vomTag.map((e) => [e.g.id, []]));
  for (const e of vomTag) {
    for (const v of e.g.nach || []) {
      if (!parId.has(v)) continue;
      offen.set(e.g.id, offen.get(e.g.id) + 1);
      folger.get(v).push(e.g.id);
    }
  }
  const bereit = vomTag.filter((e) => offen.get(e.g.id) === 0);
  const plan = [];
  while (bereit.length) {
    bereit.sort(vergleiche);
    const e = bereit.shift();
    plan.push(e.g);
    for (const f of folger.get(e.g.id)) {
      offen.set(f, offen.get(f) - 1);
      if (offen.get(f) === 0) bereit.push(parId.get(f));
    }
  }
  if (plan.length < vomTag.length) {
    const rest = vomTag.filter((e) => !plan.includes(e.g)).map((e) => e.g.id);
    fehler.push(`cycle dans nach, ${rest.length} geste(s) non ordonnables : ${rest.slice(0, 5).join(" ; ")}`);
  }
  return { plan, fehler };
}

/**
 * Les 21 jours de la fenêtre, du 26.11 au 16.12.2026.
 *
 * ELLE NE CHANGE PAS, et ce n'est pas un oubli : `joubar.mjs:40` compose ses
 * jours de mesure en `[...fensterTage(), ...WINTERTAGE]`, et y ajouter les
 * jours d'hiver ici les lui compterait DEUX FOIS (mesuré : 35 entrées pour 28
 * jours). Les jours du test entiers s'appellent `testTage()`.
 */
export function fensterTage() {
  const tage = [];
  const d = new Date(`${FENSTER.von}T12:00:00Z`);
  const bis = new Date(`${FENSTER.bis}T12:00:00Z`);
  while (d <= bis) { tage.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  return tage;
}

/**
 * LES JOURS DU TEST : les 21 de la fenêtre, PUIS les sept jours d'hiver
 * ciblés. C'est ce que `imFenster` compte déjà (geste-schema.mjs), et ce que
 * les outils de l'écran balaient quand aucun `--tag` n'est donné. Sans elle,
 * `pruefen.mjs` jugeait 21 jours sur 28 et les sept derniers ne pouvaient pas
 * être « déclarés fermés comme les autres » (plan F1 §4 point 5, décision de
 * le propriétaire du 11.10 au soir après la clause 546).
 *
 * Le J0 (`FENSTER.j0`, la veille) n'en fait pas partie : il précède la
 * fenêtre et se joue par son propre dossier (`--tag 2026-11-25 --drehbuch
 * <dossier J0>`), le filtre `ohneJ0Fensterfehler` levant la seule faute que
 * le schéma lui fasse.
 */
export function testTage() {
  return [...fensterTage(), ...WINTERTAGE];
}

/**
 * LE JOUR ZÉRO EST UN JOUR DU TEST, et la seule faute que le schéma lui fasse
 * n'en est pas une.
 *
 * `FENSTER.j0` (2026-11-25) est la VEILLE du jour 1 : il précède la fenêtre
 * par construction, donc `imFenster` le refuse et `pruefeGeste` rend « tag
 * hors de la fenêtre » pour chacun de ses gestes. M5 l'avait vu et l'a écrit
 * dans son plan (`J0-PLAN.json`, champ `avertissement_fenetre`) : « la SEULE
 * faute attendue, nommée et non corrigée ». Les outils de l'écran la retirent
 * donc, et UNIQUEMENT elle, UNIQUEMENT pour cette date : tout le reste du
 * schéma est jugé comme pour n'importe quel jour.
 *
 * Ce n'est pas la bonne place pour toujours. La vraie correction tient en un
 * mot dans `imFenster` (geste-schema.mjs, qui n'est pas un fichier de ce lot),
 * et elle vaudrait pour tous les lots qui lisent le Drehbuch ; tant qu'elle
 * n'est pas posée, ce filtre évite au J0 d'être injouable pour une faute que
 * son auteur a nommée d'avance.
 */
export function ohneJ0Fensterfehler(fehler, j0 = FENSTER.j0) {
  return (fehler || []).filter((m) => !(String(m).includes("tag hors de la fenêtre") && String(m).trimEnd().endsWith(j0)));
}

/**
 * Lit le Drehbuch et rend le plan d'un jour. Les fautes du schéma sont rendues
 * telles quelles : l'appelant refuse de jouer un jour dont le Drehbuch est faux
 * (le banc l'aurait refusé aussi).
 */
export function tagesplan(tag, dir = DREHBUCH_DIR) {
  const { gesten, fehler: schemaFehler } = liesDrehbuch(dir);
  const { plan, fehler } = ordneTag(gesten, tag);
  return { plan, fehler: [...ohneJ0Fensterfehler(schemaFehler), ...fehler], alle: gesten };
}

/**
 * La journée de chaque profil, d'un bloc (§3 ter, point 4) : pour chaque
 * profil, la suite de ses gestes dans l'ordre de l'horloge.
 */
export function agendaNachProfil(plan) {
  const m = new Map();
  for (const g of plan) {
    const p = (g.akteur && g.akteur.profil) || "?";
    if (!m.has(p)) m.set(p, []);
    m.get(p).push(g);
  }
  return m;
}

/**
 * Ce qu'un geste attend de ceux qui le précèdent le même jour : rend l'id du
 * premier `nach` du jour qui n'est pas vert, ou null. `statusParId` est la
 * table des statuts déjà écrits ce jour (PASS, FAIL, BLOCKED, SKIP) ;
 * `heuteIds` l'ensemble des ids du jour (un `nach` hors de lui est d'un autre
 * jour, déjà joué, et ne retient rien ici).
 */
export function vorgaengerOffen(g, statusParId, heuteIds) {
  for (const v of (g && g.nach) || []) {
    if (heuteIds && !heuteIds.has(v)) continue;
    if (!heuteIds && !statusParId.has(v)) continue;
    if (statusParId.get(v) !== "PASS") return v;
  }
  return null;
}
