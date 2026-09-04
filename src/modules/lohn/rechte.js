// ============================================================
//  04.09.2026 — LES DOMAINES DE DROIT DE LA PAIE, LUS SANS SE CASSER.
//
//  WILFRID TRANCHE (décision C5, sur recommandation de la session) : les
//  domaines `lohn_abzuege` et `lohn_export` entrent dans `SCHREIB_BEREICHE`
//  avec la liste standard [master, chefin, lohn] ; `LohnabzuegeTab` et les
//  quatre boutons d'export du Lohn-Monat les consultent.
//
//  POURQUOI CE FICHIER EXISTE. `src/lib/roles.js` n'appartient pas à ce
//  constructeur : le jour où ces domaines n'y sont pas encore posés,
//  `schreibRollen("lohn_export", …)` rend `[]` — donc `darfSchreiben` rend
//  `false` POUR TOUT LE MONDE, master compris. Un écran qui lirait la matrice
//  nue perdrait ses quatre boutons d'export chez tout le monde, sans qu'aucune
//  décision ait été prise : un domaine ABSENT n'est pas un domaine VIDE.
//
//  La règle est donc : la matrice d'abord, la liste de la maison en dernier
//  recours — exactement le procédé de `lnEntscheider` (ln/managementRepository
//  .js) avant que le domaine « ln » n'entre dans la table. Le jour où les
//  domaines y sont, ce fichier suit sans être retouché, surcharge comprise.
// ============================================================
import { schreibRollen, SCHREIB_BEREICHE, DROLE_LABEL } from "../../lib/roles.js";
import { tt } from "../../i18n.js";

/** La liste de la maison pour la paie — celle que la décision C5 nomme, et
 *  celle que `abschluss` / `buero` portent déjà dans la matrice. */
export const LOHN_STANDARD = ["master", "chefin", "lohn"];

/** Les profils qui écrivent dans un domaine de paie : la matrice si elle
 *  connaît le domaine (surcharge comprise), la liste de la maison sinon. */
export function lohnSchreibRollen(bereich, schreibRechte) {
  if (SCHREIB_BEREICHE[bereich]) return schreibRollen(bereich, schreibRechte);
  const roh = schreibRechte && schreibRechte[bereich];
  if (Array.isArray(roh) && roh.length) {
    const g = roh.filter((r) => typeof r === "string" && r);
    if (g.length) return g.includes("master") ? [...new Set(g)] : ["master", ...new Set(g)];
  }
  return [...LOHN_STANDARD];
}

/** Ce profil peut-il écrire dans ce domaine de paie ? */
export const darfLohn = (bereich, drole, schreibRechte) =>
  lohnSchreibRollen(bereich, schreibRechte).includes(drole);

/** Le refus EN TOUTES LETTRES : un « nicht erlaubt » nu oblige à deviner ce
 *  qu'il aurait fallu être. Rend `null` quand le geste est permis. */
export function lohnRolleFehler(bereich, drole, schreibRechte) {
  if (!drole) return tt("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt");
  if (darfLohn(bereich, drole, schreibRechte)) return null;
  return `${tt("Nur")} ${lohnSchreibRollen(bereich, schreibRechte)
    .map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("dürfen den Lohn freigeben")}`;
}
