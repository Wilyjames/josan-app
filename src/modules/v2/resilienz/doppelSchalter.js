// ============================================================
//  V2 · L5 RÉSILIENCE · doppelSchalter.js (compte 3, lot c3/fragilitaet-doppel-1219, 19.12.2026) — clé
//  fix:fragilitaet_doppel_1219, livrée AUS (fiche docs/schalter/fix-fragilitaet-doppel-1219.md). Sans carte, carte
//  illisible ou valeur ≠ « an » : ersatz.js et fragilitaet.js rendent ce qu'ils rendaient hier, à l'octet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const FRAGILITAET_DOPPEL = "fix:fragilitaet_doppel_1219";
export const fragilitaetDoppelAn = () => { try { return schalterAn(FRAGILITAET_DOPPEL) === true; } catch { return false; } };
