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
import { readFromKarte } from "../../lib/schalterKarte.js";   // T40 B : lecteur pur, posé par backendFlag
import { funktionsCode, funktionsLabel } from "../../lib/funktionen.js"; import { ohneHauptsperre } from "./plansperreHaupt1223.js";   // 23.12.2026 : l'interrupteur général de la Plansperre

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

/** Les fonctions AJOUTÉES par la règle à cette liste (EIN : ["425 WS HFE"] pour qui a 100 sans 425), sinon [].
 *  Pour l'affichage « automatisch (Sipo) » : une pastille sans bouton de retrait, jamais écrite. */
export function sipoAutomatisch(funktionen) {
  const mit = mitSipo425(funktionen);
  return mit === funktionen || !Array.isArray(mit) ? [] : mit.slice(funktionen.length);
}
export const SIPO_AUTO_TEXT = "automatisch (Sipo)";

/** Les portes de `verwaltung/logic.js`, bâties ICI (ce fichier-là est cité par numéro de ligne et ne grandit pas).
 *  `h` : ses fonctions brutes (maPlanbarRoh, maPlanbarFuerEinsaetzeRoh) et ses outils. */
export function sipoPlanbarBauen(h) {
  /** Les Voraussetzungen du Sipo sont-elles PROUVÉES ? Au moins une pièce exigée pour 100 (hors Pflicht),
   *  valable et contrôlée, et aucun motif qui ferme 100. Sans type exigé pour 100 : non prouvé (prudence). */
  function sipoGedeckt(maDokumente, dokumentTypen, now, einstellungen, opt) {
    const sipoTypen = (dokumentTypen || []).filter((t) => t && !t.pflicht && h.voraussetzungsFunktionen(t).includes(SIPO_CODE));
    if (!sipoTypen.length) return false;
    const ids = new Set(sipoTypen.map((t) => t.id));
    const jetzt = now || new Date();
    const hat = (maDokumente || []).some((d) => d && !d.deletedAt && ids.has(d.typId)
      && (!d.ablaufAm || h.tageBis(d.ablaufAm, jetzt) >= 0) && h.dokumentPruefung(d) === "geprueft");
    if (!hat) return false;
    const r = h.maPlanbarRoh(maDokumente, dokumentTypen, [h.funktionsLabel(SIPO_CODE)], jetzt, einstellungen, opt);
    return !!r && Array.isArray(r.gruende) && r.gruende.length === 0;
  }
  function maPlanbarSipo(maDokumente, dokumentTypen, funktionen, now = new Date(), einstellungen = null, opt = null) {
    if ((opt && opt.lohn) || !sipo425An()) return h.maPlanbarRoh(maDokumente, dokumentTypen, funktionen, now, einstellungen, opt);
    // La liste reste BRUTE ici : un 425 seulement dérivé n'ajoute aucun motif (il ne rend personne « nicht planbar »).
    const r = h.maPlanbarRoh(maDokumente, dokumentTypen, funktionen, now, einstellungen, opt);
    return nenntHfe(r) ? sipoDeckt425(r, sipoGedeckt(maDokumente, dokumentTypen, now, einstellungen, opt), opt) : r;
  }
  /** 23.12.2026 : la porte de toute l'app. Interrupteur général AUS → aucun papier ne ferme (plansperreFunktion.js). */
  function maPlanbar(maDokumente, dokumentTypen, funktionen, now = new Date(), einstellungen = null, opt = null) {
    return ohneHauptsperre(maPlanbarSipo(maDokumente, dokumentTypen, funktionen, now, einstellungen, opt), opt);
  }
  /** Un mois DÉJÀ TRAVAILLÉ = la paie : il se juge comme avant, interrupteur ou non (opt.lohn). */
  function maPlanbarFuerEinsaetze(maDokumente, dokumentTypen, einsaetze, einstellungen = null, jetzt = new Date(), opt = null) {
    return ohneHauptsperre(h.maPlanbarFuerEinsaetzeRoh(maDokumente, dokumentTypen, einsaetze, einstellungen, jetzt, { ...(opt || {}), maId: opt && opt.maId, lohn: true }), opt);
  }
  /** Les Funktionen d'un homme telles qu'on les AFFICHE et les CONTRÔLE (EIN : 425 dérivé de Sipo). */
  function funktionenWirksam(ma, maFunktionen) { return mitSipo425(h.funktionenVon(ma, maFunktionen)); }
  return { maPlanbar, maPlanbarFuerEinsaetze, funktionenWirksam };
}
