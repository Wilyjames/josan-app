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
//  L'AUDITOIRE — décision M6 (16.11, message 4f5o, qui tranche l'écart que
//  j'avais déclaré) : ON NE CRÉE AUCUN DROIT. L'outil n'est montré qu'aux
//  profils qui ont DÉJÀ le droit d'écriture « ln » de cet écran
//  (`darfSchreiben("ln", …)`, lib/roles.js) — et à personne d'autre.
//  `SCHREIB_BEREICHE.ln.standard` vaut ["master","chefin","lnb"] : si la
//  Verwaltung ne l'a pas, elle ne le voit pas. Rien n'est ajouté au
//  catalogue, rien n'est touché dans roles.js.
//
//  Les TROIS SERRURES de lib/dokument/menage.js restent entières et au-dessous :
//  la clé, `bestaetigt === true`, et le re-jugement de chaque id.
//  Fiche : docs/schalter/ln-menage.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { SCHALTER_MENAGE } from "../../lib/lnZeitraum.js";
import { darfSchreiben } from "../../lib/roles.js";

export { SCHALTER_MENAGE };

let forciert = null;

/** Vrai seulement si `ln:menage` vaut « an » (ou si un banc l'a forcée). */
export function menageAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(SCHALTER_MENAGE) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function menageSchalterSetzen(an) { forciert = an == null ? null : !!an; }

/** Qui voit le panneau : la clé ET le droit d'écriture « ln » déjà en place.
 *  Les deux, jamais l'un seul — et pas un droit de plus. */
export function menageSichtbar(drole, schreibrechte = null) {
  return menageAn() && darfSchreiben("ln", drole || null, schreibrechte);
}
