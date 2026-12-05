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
import { lesbarerName } from "./netzCockpit.js";
import { AUFGABEN_KETTE_TEXT } from "../ketten/aufgabenKetteText.js";

/** M40-V16 (04.12, décision M10 95) : le nom lisible d'une chaîne — le titre que l'app montre déjà pour elle (AUFGABEN_KETTE_TEXT :
 *  « TÜV-Erneuerung », « Führerschein-Erneuerung »…), sinon le repli lisible commun du jumeau (lesbarerName : « Abwesenheit »,
 *  « Baustellenende »). Aucun texte inventé ; jamais l'id translittéré quand un titre existe. */
export function ketteName(code) {
  const t = AUFGABEN_KETTE_TEXT[code];
  return t && typeof t.titel === "string" && t.titel.trim() ? t.titel.trim() : lesbarerName(code);
}

/** La carte se monte-t-elle dans le Cockpit ? (réseau, clé du lot, droit de la Steuerung du Cockpit ET rôle Leitung) */
export function ketteFusionHier(an, drole) {
  try { return !!an && an.steuerung === true && tagesberichtNetzAn() === true && ketteFusionAn() && wasWaereDarf(drole) === true; } catch { return false; }
}
