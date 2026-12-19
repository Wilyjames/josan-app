// ============================================================
//  RACCORD ZWEI-TABS C1 (19.12.2026) — les deux clés client du lot (AUS par défaut, AUS = l'app d'hier à l'octet).
//   · fix:selbst_rueckgaengig_1218    — Selbst Stopp : « Rückgängig » versionné (fiche docs/schalter/fix-selbst-rueckgaengig-1218.md) ;
//   · fix:vernetzung_rueckgaengig_1218 — Ausführung : réserver l'ordre au serveur avant de défaire
//     (fiche docs/schalter/fix-vernetzung-rueckgaengig-1218.md).
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const SELBST_RUECK_SCHALTER = "fix:selbst_rueckgaengig_1218";
export const VERNETZUNG_RUECK_SCHALTER = "fix:vernetzung_rueckgaengig_1218";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const selbstRueckVersionAn = () => an(SELBST_RUECK_SCHALTER);
export const vernetzungRueckReserviertAn = () => an(VERNETZUNG_RUECK_SCHALTER);

/** Le texte du refus « quelqu'un a changé entre-temps » (les deux écrans). */
export const INZWISCHEN_GEAENDERT = "Inzwischen geändert — bitte neu laden.";
