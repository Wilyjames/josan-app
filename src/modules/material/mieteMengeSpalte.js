// ============================================================
//  P064-03 (parcours 064, 11.11.2026 ; M2.fautes-app, 12.11.2026) — LA
//  BUCHHALTUNG DIT COMBIEN DE PIÈCES SONT LOUÉES.
//  Le prix y est écrit « je Stück » et le coût compte les pièces, mais la
//  table ne montrait la Menge nulle part (le CSV la porte déjà, miete.js).
//  Une colonne NEUVE à l'écran : interrupteur AUS (PROTOCOLE §5)
//  `read_from["material:miete_menge_spalte"] = "an"`, fiche
//  docs/schalter/material-miete-menge-spalte.md. AUS : la table d'avant.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MIETE_MENGE_SPALTE_SCHALTER = "material:miete_menge_spalte";

export function mieteMengeSpalteAn() {
  try { return schalterAn(MIETE_MENGE_SPALTE_SCHALTER); } catch { return false; }
}

/** La Menge comme le CSV l'écrit (miete.js `deMenge`) : virgule allemande, 1 par défaut. */
export function mieteMengeText(n) {
  const z = Number(n);
  return Number.isFinite(z) && z > 0 ? String(Math.round(z * 100) / 100).replace(".", ",") : "1";
}
