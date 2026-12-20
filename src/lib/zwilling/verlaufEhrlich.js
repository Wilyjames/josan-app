// ============================================================
//  Z1 · V394 (13.12.2026) — ligne 394 du concept : « prévoir, détecter, optimiser dépendent de l'historique ».
//  Clé CLIENT `zwilling:verlauf_ehrlich_1213` (read_from, lue par schalterAn). AUS (absente, ≠ « an », carte illisible) :
//  rien de ce fichier ne change un rendu — les écrans d'hier, à l'octet.
//  AN : quand l'historique ne suffit pas, l'app le DIT (« Noch zu wenig Verlauf: … ») avec la base réelle (combien de cas,
//  combien de semaines couvertes) au lieu de prédire comme si c'était sûr. Jamais d'estimation inventée.
//  Fiche : docs/schalter/zwilling-verlauf-ehrlich-1213.md
//  Ce fichier ne fait que lire la clé ; les mots et les seuils sont dans verlaufEhrlichText.js (pur, sans import).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
export { VERLAUF_EHRLICH_SCHALTER, MATERIAL_MINDEST, NETZ_MINDEST_WOCHEN, materialVerlaufText, netzAbdeckungText, nachgespieltText, PROJEKT_MINDEST_LN, projektVerlaufText } from "./verlaufEhrlichText.js";

import { VERLAUF_EHRLICH_SCHALTER } from "./verlaufEhrlichText.js";
export const verlaufEhrlichAn = () => { try { return schalterAn(VERLAUF_EHRLICH_SCHALTER) === true; } catch { return false; } };
