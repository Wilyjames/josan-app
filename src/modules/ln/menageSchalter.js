// ============================================================
//  T44 · 41 P74, part ménage (verdict M6 20261116T153433Z-M6-M3_ma-b-g8ar).
//
//  `ln:menage` existe depuis le 11.11 (lib/lnZeitraum.js, SCHALTER_MENAGE) et
//  n'a JAMAIS eu d'appelant : la clé promettait un comportement qui n'arrivait
//  pas. M6 a tranché l'hôte (LnManagementView), l'auditoire et le couloir ; le
//  geste existe donc enfin, et il reste ÉTEINT.
//
//  Ce module ne fait que LIRE la clé sans attendre (`menageAktiv` de
//  lib/dokument/menage.js est asynchrone : un rendu ne peut pas l'attendre).
//  Le panneau n'est MONTÉ que si elle est allumée : AUS = rien à l'écran, et
//  même aucune lecture de la liste des documents.
//
//  L'AUDITOIRE — décision M6 : Verwaltung et master SEULEMENT.
//  ÉCART MESURÉ, déclaré : `SCHREIB_BEREICHE.ln.standard` (lib/roles.js:1159)
//  vaut ["master","chefin","lnb"] — `verwaltung` n'y est PAS. Exiger en plus le
//  droit d'écriture « ln » déjà en place sur l'écran rendrait la décision de M6
//  inatteignable pour Verwaltung. L'auditoire est donc la liste nommée par M6,
//  sans droit nouveau et sans toucher roles.js. La clé est AUS : rien ne change
//  aujourd'hui, et M6 corrige en une ligne si elle voulait l'autre lecture.
//
//  Les TROIS SERRURES de lib/dokument/menage.js restent entières et au-dessous :
//  la clé, `bestaetigt === true`, et le re-jugement de chaque id.
//  Fiche : docs/schalter/ln-menage.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { SCHALTER_MENAGE } from "../../lib/lnZeitraum.js";

export { SCHALTER_MENAGE };

/** L'auditoire du ménage, nommé par M6. Aucun droit neuf, aucune entrée au catalogue. */
export const MENAGE_DROLES = Object.freeze(["verwaltung", "master"]);

let forciert = null;

/** Vrai seulement si `ln:menage` vaut « an » (ou si un banc l'a forcée). */
export function menageAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(SCHALTER_MENAGE) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function menageSchalterSetzen(an) { forciert = an == null ? null : !!an; }

/** Qui voit le panneau : la clé ET l'auditoire. Les deux, jamais l'un seul. */
export function menageSichtbar(drole) {
  return menageAn() && MENAGE_DROLES.includes(String(drole || ""));
}
