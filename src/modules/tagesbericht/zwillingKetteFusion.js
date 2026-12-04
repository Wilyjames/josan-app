// ============================================================
//  ZWILLING · Q-F EXÉCUTÉE — LA CLÉ ET LA GARDE DE LA CARTE (M10, 04.12, lot T12). Clé CLIENT seule
//  `zwilling:kette_fusion_1204` (aucune migration ne la lit : aucune ligne dans ETAT-CIBLE.json), en plus de `tagesbericht:netz`.
//  Seul « an » allume ; absente, « aus », « AN », carte illisible ou lecteur en panne : faux — l'app d'hier, octet pour octet.
//  La carte « Ablauf und Kette: eine Zeile » se monte dans le Cockpit pour la Leitung seule (le juge de « Was wäre » :
//  wasWaereDarf), avec le droit de la Steuerung du Cockpit. Elle LIT (catalogue, dossiers du Cockpit, magasin des chaînes au
//  clic) et n'écrit rien. docs/schalter/zwilling-kette-fusion-1204.md (hier : sans)
// ============================================================
import { ketteFusionAn } from "../../lib/zwilling/katalogFusion.js";
import { tagesberichtNetzAn, wasWaereDarf } from "./schalter.js";

/** La carte se monte-t-elle dans le Cockpit ? (réseau, clé du lot, droit de la Steuerung du Cockpit ET rôle Leitung) */
export function ketteFusionHier(an, drole) {
  try { return !!an && an.steuerung === true && tagesberichtNetzAn() === true && ketteFusionAn() && wasWaereDarf(drole) === true; } catch { return false; }
}
