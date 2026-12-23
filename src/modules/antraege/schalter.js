// E1 (M1.ba-09, 11.11.2026) — interrupteur AUS de la coupe corrigée dans le même mois après reprise (règle de paie).
// Fichier à part : la lecture du drapeau reste hors des lecteurs de requêtes (echtzeitKarte).
import { schalterAn } from "../../data/backendFlag.js";
export const STORNO_GLEICHER_MONAT = "antraege:vorschuss_storno_gleicher_monat";
export function stornoGleicherMonat() { try { return schalterAn(STORNO_GLEICHER_MONAT); } catch { return false; } }
// A6 (23.12.2026) — lohn:vorschuss_neue_faelligkeit_1223 (AUS) : une approbation reprise puis redonnée est une décision NEUVE, elle reçoit sa
// propre échéance (décidé le 23.12., prets/CHEF-2243-LOHN-UND-ALLES.md). AUS : l'échéance du premier accord reste (n°115, R18/A6).
export const VORSCHUSS_NEUE_FAELLIGKEIT = "lohn:vorschuss_neue_faelligkeit_1223";
/** Repris APRÈS le dernier accord ? Un accord signé deux fois sans reprise garde son échéance, clé allumée ou non. */
export function neueFaelligkeitNoetig(antrag) {
  try { if (!schalterAn(VORSCHUSS_NEUE_FAELLIGKEIT)) return false; } catch { return false; }
  return !!(antrag && antrag.ruecknahmeAm) && String(antrag.ruecknahmeAm) >= String(antrag.entschiedenAm || "");
}
