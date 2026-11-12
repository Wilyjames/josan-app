// ============================================================
//  08.10.2026 · Wortlaut 455, lot E — LES RESTES DU WOCHENPLAN EN LIGNES.
//  (docs/KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md §2.4, §5.1, §8.2, §10.)
//
//  ① L'ORDRE DES LIGNES (§2.4, §10). « L'ordre des lignes est stable. Une
//    Baustelle qui continue la semaine suivante y garde sa place (§8.2). […]
//    le planificateur peut les déplacer à la main, et cet ordre est retenu. »
//    L'ordre manuel est un tableau d'identifiants de ligne porté par la
//    semaine (`reihenfolge`, stocké `rf`), posé seulement s'il existe.
//
//    TROIS SOURCES, dans cet ordre de priorité :
//     · l'ordre manuel de la semaine, s'il existe ;
//     · sinon, l'ordre de la semaine PRÉCÉDENTE pour les lignes qui la
//       continuent (même `zeile`, sinon même nom de Baustelle) : la ligne
//       garde sa place d'une semaine à l'autre ;
//     · sinon, l'ordre de création (celui de `zeilenBilden`), inchangé.
//    Une ligne que la source ne connaît pas vient APRÈS les lignes connues,
//    dans l'ordre de création : une Baustelle neuve s'ajoute en bas, rien ne
//    saute. Décision du lot (456) : le défaut reste l'ordre de création et
//    non « par premier jour d'activité » (§2.4) ; le commentaire de la
//    grille (App.jsx, WochenboardGrid) le dit déjà : un tri par premier jour
//    ferait bouger une ligne à chaque jour ajouté, et le propriétaire a accepté ce
//    dessin (clauses 421 à 426).
//
//  ② L'IDENTITÉ DE LIGNE (§8.2). Une ligne est reconnue d'une semaine à
//    l'autre par sa `zeile`, sinon par le nom de sa Baustelle. Déplacer une
//    ligne à la main lui DONNE une `zeile` (et à toutes ses voisines qui
//    n'en ont pas) : l'ordre retenu ne peut pas reposer sur une position, qui
//    change à chaque Kasten effacé ou dupliqué.
//
//  ③ CTRL+D (§5.1). « Au clavier, sur ordinateur, Ctrl+D sur une case
//    sélectionnée fait la même chose » que « ⧉ ». Le prédicat est ici ; il ne
//    se déclenche JAMAIS dans un champ de saisie.
//
//  PUR : ni React, ni magasin. L'hôte écrit par sa porte (`mut`).
// ============================================================
import { clean } from "./format.js";
import { zeilenBilden, zeileVon, neueZeileId } from "./schichtSpuren.js";

/** L'ordre manuel stocké, nettoyé : des identifiants valides, sans doublon. */
export function reihenfolgeVon(x) {
  if (!Array.isArray(x)) return [];
  const out = [];
  for (const v of x) { const z = zeileVon(v); if (z && !out.includes(z)) out.push(z); }
  return out;
}

/** L'identifiant de ligne d'une ligne de `zeilenBilden`, ou "". */
const zeileDerLinie = (week, L) => {
  for (const k of (L && L.kaesten) || []) {
    const z = zeileVon(week && week.blocks && week.blocks[k.bi] && week.blocks[k.bi].zeile);
    if (z) return z;
  }
  return "";
};
/** Le nom de Baustelle d'une ligne, en minuscules, ou "". */
const nameDerLinie = (week, L) => {
  for (const k of (L && L.kaesten) || []) {
    const b = week && week.blocks && week.blocks[k.bi];
    const n = clean(((b && b.titles) || []).find(Boolean)).toLowerCase();
    if (n) return n;
  }
  return "";
};

/** Range `linien` (de `zeilenBilden(week)`) selon un rang ; les inconnues après. */
function nachRang(linien, rang) {
  return linien.map((L, i) => ({ L, i, r: rang(L) }))
    .sort((a, b) => {
      const ra = a.r == null ? Infinity : a.r, rb = b.r == null ? Infinity : b.r;
      return (ra - rb) || (a.i - b.i);
    }).map((x) => x.L);
}

/**
 *  Les lignes de la semaine, DANS L'ORDRE où la grille les montre.
 *  @param week     la semaine affichée.
 *  @param vorwoche la semaine précédente (lundi − 7 jours), ou `null`.
 *  @returns le tableau de `zeilenBilden(week)`, rangé, chaque ligne portant
 *           `zeile` (son identifiant, ou "") et `quelle` ("manuell" |
 *           "vorwoche" | "erstellung").
 */
export function zeilenOrdnen(week, { vorwoche = null } = {}) {
  const linien = zeilenBilden(week).map((L) => ({ ...L, zeile: zeileDerLinie(week, L) }));
  const rf = reihenfolgeVon(week && week.reihenfolge);
  if (rf.length) {
    const pos = new Map(rf.map((z, i) => [z, i]));
    return nachRang(linien, (L) => (L.zeile && pos.has(L.zeile) ? pos.get(L.zeile) : null))
      .map((L) => ({ ...L, quelle: "manuell" }));
  }
  if (vorwoche && Array.isArray(vorwoche.blocks) && vorwoche.blocks.length) {
    //  L'ordre de la semaine d'avant, tel qu'ELLE le montre (son ordre manuel
    //  compris), sans remonter plus loin : une semaine se lit sur sa voisine.
    const vor = zeilenOrdnen(vorwoche, { vorwoche: null });
    const proZeile = new Map(), proName = new Map();
    vor.forEach((L, i) => {
      if (L.zeile && !proZeile.has(L.zeile)) proZeile.set(L.zeile, i);
      const n = nameDerLinie(vorwoche, L);
      if (n && !proName.has(n)) proName.set(n, i);
    });
    if (proZeile.size || proName.size) {
      return nachRang(linien, (L) => {
        if (L.zeile && proZeile.has(L.zeile)) return proZeile.get(L.zeile);
        const n = nameDerLinie(week, L);
        return n && proName.has(n) ? proName.get(n) : null;
      }).map((L) => ({ ...L, quelle: "vorwoche" }));
    }
  }
  return linien.map((L) => ({ ...L, quelle: "erstellung" }));
}

/**
 *  DÉPLACER UNE LIGNE d'un cran, à la main. Rend une NOUVELLE semaine (rien
 *  n'est muté) où chaque ligne porte une `zeile` et où `reihenfolge` dit
 *  l'ordre entier ; ou un refus nommé.
 *  @param bi        un Kasten de la ligne à déplacer.
 *  @param richtung  -1 (vers le haut) ou +1 (vers le bas).
 *  @param neueId    la fabrique d'identifiants (le banc la fixe).
 *  → { woche, von, nach } | { refus:{code} }
 */
export const VERSCHIEBEN_REFUS = Object.freeze({
  kein_kasten: { code: "kein_kasten", text: "Diese Zeile gibt es in dieser Woche nicht." },
  rand: { code: "rand", text: "Die Zeile steht schon am Rand." },
  richtung: { code: "richtung", text: "Nach oben oder nach unten?" },
});
export function zeileVerschieben(week, bi, richtung, { vorwoche = null, neueId = neueZeileId } = {}) {
  if (richtung !== -1 && richtung !== 1) return { refus: VERSCHIEBEN_REFUS.richtung };
  if (!week || !Array.isArray(week.blocks) || !week.blocks[bi]) return { refus: VERSCHIEBEN_REFUS.kein_kasten };
  const linien = zeilenOrdnen(week, { vorwoche });
  const von = linien.findIndex((L) => L.kaesten.some((k) => k.bi === bi));
  if (von < 0) return { refus: VERSCHIEBEN_REFUS.kein_kasten };
  const nach = von + richtung;
  if (nach < 0 || nach >= linien.length) return { refus: VERSCHIEBEN_REFUS.rand };
  const blocks = week.blocks.slice();
  const ids = linien.map((L) => {
    if (L.zeile) {
      //  Une ligne dont un Kasten seulement porte la `zeile` : ses frères la
      //  reçoivent aussi, sinon ils redeviendraient des lignes à part.
      for (const k of L.kaesten) if (zeileVon(blocks[k.bi] && blocks[k.bi].zeile) !== L.zeile) blocks[k.bi] = { ...blocks[k.bi], zeile: L.zeile };
      return L.zeile;
    }
    const id = neueId();
    for (const k of L.kaesten) blocks[k.bi] = { ...blocks[k.bi], zeile: id };
    return id;
  });
  const t = ids[von]; ids[von] = ids[nach]; ids[nach] = t;
  return { woche: { ...week, blocks, reihenfolge: ids }, von, nach };
}

/** La semaine qui précède `week` (lundi − 7 jours) dans `weeks`, ou `null`. */
export function vorwocheVon(weeks, week) {
  const m = week && week.monday ? new Date(week.monday) : null;
  if (!m || Number.isNaN(m.getTime()) || !Array.isArray(weeks)) return null;
  for (const w of weeks) {
    const v = w && w.monday ? new Date(w.monday) : null;
    if (v && !Number.isNaN(v.getTime()) && Math.round((m - v) / 86400000) === 7) return w;
  }
  return null;
}

/**
 *  §8.2 — LA LIGNE GARDE SON IDENTITÉ. Chaque ligne qui n'a pas encore de
 *  `zeile` en reçoit une (tous ses Kästen la même) ; une ligne qui en a une
 *  la garde. Utilisé à la copie de semaine : la source et la copie portent
 *  alors le MÊME identifiant, et la ligne se reconnaît d'une semaine à
 *  l'autre sans dépendre de son nom. Rend de NOUVEAUX blocks (rien muté) et
 *  le nombre de lignes nommées.
 */
export function zeilenIdsVergeben(week, { neueId = neueZeileId } = {}) {
  const blocks = ((week && week.blocks) || []).slice();
  let vergeben = 0;
  for (const L of zeilenBilden(week)) {
    if (zeileDerLinie(week, L)) continue;
    const id = neueId();
    for (const k of L.kaesten) blocks[k.bi] = { ...blocks[k.bi], zeile: id };
    vergeben++;
  }
  return { blocks, vergeben };
}

/** La semaine copiée (+7 jours) emporte l'ordre retenu de sa source (§8.2). */
export function reihenfolgeFuerKopie(src) {
  const rf = reihenfolgeVon(src && src.reihenfolge);
  return rf.length ? rf : null;
}

/**
 *  CTRL+D (§5.1) : la touche duplique la case choisie, jamais dans un champ.
 *  @param e  l'événement clavier (ou sa forme minimale au banc).
 */
export function istTagDuplizierenTaste(e) {
  if (!e || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return false;
  if (String(e.key || "").toLowerCase() !== "d") return false;
  const t = e.target;
  if (!t) return true;
  const tag = String(t.tagName || "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
  if (t.isContentEditable) return false;
  return true;
}
