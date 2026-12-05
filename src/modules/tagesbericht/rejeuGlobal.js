// ============================================================
//  ZWILLING · EINE EINSTELLUNG TESTEN — DAS GANZE NETZ (M10, 04.12 ; lot G1, clé CLIENT `zwilling:rejeu_global_1204`, AUS par défaut,
//  effective seulement avec le lot R — zwilling:rejeu_reglage_1203 — et donc tagesbericht:netz).
//  Le trou du lot R : « Simulieren » n'y rejoue que l'Ablauf touché (le jumeau d'hier coûtait ≈ 35 s par passe au volume réel) ;
//  les plafonds que TOUS les Abläufe partagent (gestes par passage, cloches par passage, cloches par destinataire et par jour)
//  n'y sont pas recalculés (« gekappt nicht neu gerechnet ») et une escalade globale de plus de 1 500 lignes répond « zu groß ».
//  AN : « Simulieren » rejoue TOUT le réseau — les 4 dernières semaines réelles, tous les Abläufe — avec le réglage proposé, par le
//  jumeau RAPIDE (src/lib/zwilling/reglerSimulationSchnell.js, lot P : mêmes résultats à l'octet que reglerSimulation.js), en
//  générateur (l'écran l'avance par tranches, rejeuGlobalRechner.js), et montre la différence COMPLÈTE :
//   · les gestes qui changeraient, dans TOUS les Abläufe — l'Ablauf touché d'abord, les effets de bord sur les autres à part ;
//   · les retards évités / créés : l'étape touchée dans l'histoire (lot R, Frist / Träger) ET, dans tout le réseau, les étapes que le
//     jumeau relance (rappel = échéance dépassée) avant / après ; « überfällig am Ende » ;
//   · la charge par fonction avant / après (étapes, ouvertes, cloches) et par destinataire-rôle (le rapport du jumeau) ;
//   · les plafonds partagés RECALCULÉS (retenus par passage, retenus par destinataire et par jour, jours à la limite).
//  « avant » (le verlauf recalculé — R3 du lot R : échéance de chaque étape = ouverture + Frist du modèle — et son rejeu) ne dépend
//  que du verlauf lu : UNE passe par lecture, gardée en mémoire de l'onglet (WeakMap sur l'objet lu ; rien n'est écrit nulle part).
//  RIEN N'EST ÉCRIT, RIEN N'EST APPELÉ : seul « Übernehmen » écrit (chemins du lot R, inchangés). Clé absente, « aus », « AN » :
//  le lot R d'hier, à l'octet. CE FICHIER EST PUR (hors la clé) : ni React, ni I/O, ni horloge. Ids et nombres, aucun nom de
//  personne, aucune donnée de paie (la paie n'est qu'un compte du verlauf, redit tel quel). Fiche : docs/schalter/zwilling-rejeu-global-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { zwillingRejeuReglageAn } from "./rejeuReglageDienst.js";
export const REJEU_GLOBAL_SCHALTER = "zwilling:rejeu_global_1204";
/** Vrai seulement si le lot R est allumé ET `zwilling:rejeu_global_1204` dit « an » ; toute erreur = AUS. */
export function zwillingRejeuGlobalAn() {
  try { return zwillingRejeuReglageAn() && schalterAn(REJEU_GLOBAL_SCHALTER) === true; } catch { return false; }
}

// G1-bis (M10-A2, 04.12) : le calcul pur vit dans rejeuGlobalKern.js (il tourne aussi dans le Web Worker du rejeu global) ; tout est
// réexporté ici, les imports existants ne changent pas.
export * from "./rejeuGlobalKern.js";
