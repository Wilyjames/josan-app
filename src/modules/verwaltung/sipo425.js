// ============================================================
//  HOTFIX 12.11.2026 — SIPO ⇒ 425, UNE SEULE SOURCE.
//
//  Ordre du propriétaire, mot pour mot : « celui qui a les Voraussetzungen
//  pour le Sipo a automatiquement les Voraussetzungen pour 425 ; et celui qui
//  a Sipo dans ses Funktionen a automatiquement le 425 dans ses Funktionen ».
//  Sipo = « 100 SI » (Sicherungsposten) ; 425 = « 425 WS HFE ».
//
//  RÈGLE DÉRIVÉE, JAMAIS ÉCRITE. Aucune donnée ne change : la liste brute
//  (Zuordnung de la Verwaltung, fiche) reste ce qu'elle est, et les éditeurs
//  la lisent brute — sinon un simple « Speichern » écrirait 425 dans les
//  données. Seuls les LECTEURS (affichage, listes de choix, contrôles,
//  assistant) voient la liste dérivée.
//  JAMAIS L'INVERSE : 425 n'implique pas Sipo.
//
//  LA PAIE N'EST PAS TOUCHÉE : la porte de la paie (opt.lohn) juge comme
//  avant ; aucun taux, aucune Zulage, aucune ligne ne dépend de la liste.
//
//  Interrupteur read_from["funktion.sipo_425"] = "ein" (absent = AUS = comme
//  avant, byte-gleich). Fiche : docs/schalter/funktion-sipo-425.md.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { funktionsCode, funktionsLabel } from "../../lib/funktionen.js";

export const SIPO_CODE = "100";
export const HFE_CODE = "425";
export const SIPO_425_SCHALTER = "funktion.sipo_425";

/** L'interrupteur. Toute erreur de lecture = AUS. */
export function sipo425An() {
  try { return readFromKarte()[SIPO_425_SCHALTER] === "ein"; } catch { return false; }
}

const hatCode = (liste, code) => Array.isArray(liste) && liste.some((f) => funktionsCode(f) === code);

/** Les Funktionen d'un homme, avec 425 DÉRIVÉ de Sipo. Rend la MÊME liste
 *  (même référence) quand rien ne s'ajoute : AUS, pas de Sipo, ou 425 déjà là. */
export function mitSipo425(funktionen) {
  if (!Array.isArray(funktionen) || !sipo425An()) return funktionen;
  if (!hatCode(funktionen, SIPO_CODE) || hatCode(funktionen, HFE_CODE)) return funktionen;
  return [...funktionen, funktionsLabel(HFE_CODE)];
}

/** Le code d'une fonction dont les Voraussetzungen couvrent AUSSI `code`
 *  (EIN : 425 → 100), sinon null. Pour l'assistant (Scheine). */
export function voraussetzungAuchVon(code) {
  return sipo425An() && funktionsCode(code) === HFE_CODE ? SIPO_CODE : null;
}

/** Le verdict de `maPlanbar` relu avec la règle : un homme qui A les
 *  Voraussetzungen du Sipo (`sipoGedeckt`, calculé par verwaltung/logic.js :
 *  au moins une pièce exigée pour 100, valable et contrôlée, et aucun motif
 *  qui ferme 100) a celles du 425. Un motif qui ne fermait QUE 425 tombe ; un
 *  motif qui fermait 425 et autre chose garde l'autre chose. Un motif sans
 *  fonction (Pflicht : ferme tout) ne bouge pas. Porte de la paie (opt.lohn),
 *  AUS, ou Sipo non couvert : le MÊME objet, inchangé. */
export function sipoDeckt425(r, sipoGedeckt, opt = null) {
  if (!r || !Array.isArray(r.gruende) || (opt && opt.lohn) || !sipoGedeckt || !sipo425An()) return r;
  const code = (f) => funktionsCode(f) || String(f);
  let geaendert = false;
  const gruende = [];
  for (const g of r.gruende) {
    const fn = g.funktionen || [];
    if (!fn.some((f) => code(f) === HFE_CODE)) { gruende.push(g); continue; }
    geaendert = true;
    const rest = fn.filter((f) => code(f) !== HFE_CODE);
    if (rest.length) gruende.push({ ...g, funktionen: rest });
  }
  if (!geaendert) return r;
  const alleFunktionen = gruende.some((g) => !(g.funktionen || []).length);
  const gesperrteFunktionen = alleFunktionen ? [] : [...new Set(gruende.flatMap((g) => g.funktionen || []))];
  return { ...r, planbar: gruende.length === 0, gruende, gesperrteFunktionen, alleFunktionen };
}

/** Le motif nomme-t-il 425 ? (pour ne calculer `sipoGedeckt` que s'il sert) */
export const nenntHfe = (r) => !!(r && Array.isArray(r.gruende) && r.gruende.some((g) => (g.funktionen || []).some((f) => (funktionsCode(f) || String(f)) === HFE_CODE)));
