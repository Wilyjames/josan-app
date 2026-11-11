// E1 (M1.ba-09, 11.11.2026) — interrupteur AUS de la coupe corrigée dans le même mois après reprise (règle de paie).
// Fichier à part : la lecture du drapeau reste hors des lecteurs de requêtes (echtzeitKarte).
import { schalterAn } from "../../data/backendFlag.js";
export const STORNO_GLEICHER_MONAT = "antraege:vorschuss_storno_gleicher_monat";
export function stornoGleicherMonat() { try { return schalterAn(STORNO_GLEICHER_MONAT); } catch { return false; } }
