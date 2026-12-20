// ============================================================
//  08.12.2026 · M3 · « LE CIRCUIT DES UNTERKUNFT NE LIT PAS L'EINSATZTABELLE ».
//  La clé `unterkunft:plan_kreis_1208` (AUS) — fiche
//  docs/schalter/unterkunft-plan-kreis-1208.md. Feuille sans dépendance du
//  module : planBedarf.js, planFreigabe.js et planKreis.js la lisent sans
//  s'importer en rond. AUS (absente, autre valeur, carte illisible) = la base.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const PLAN_KREIS_SCHALTER = "unterkunft:plan_kreis_1208";

export function planKreisAn() {
  try { return schalterAn(PLAN_KREIS_SCHALTER) === true; } catch { return false; }
}
