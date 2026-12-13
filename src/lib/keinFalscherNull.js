// ============================================================
//  N4 · 13.12.2026 — KEIN FALSCHER NULL (Material-QR, Kraftstoff-Leitstand).
//
//  Une donnée qui n'est pas lue (lecture tombée) ou pas encore chargée n'est
//  jamais un zéro : l'écran le dit (« nicht gelesen » / « Wird geladen … »),
//  et ne compte rien. Une donnée lue garde son vrai chiffre.
//
//  Interrupteur `read_from["fix:kein_falscher_null_1213"] = "an"`, STANDARD AUS :
//  AUS, les deux écrans rendent à l'octet ce qu'ils rendaient hier.
//  Doc : docs/schalter/fix-kein-falscher-null-1213.md
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const KEIN_FALSCHER_NULL_SCHALTER = "fix:kein_falscher_null_1213";

/** Le seul lecteur de l'interrupteur (standard AUS). */
export function keinFalscherNullAn() {
  try { return schalterAn(KEIN_FALSCHER_NULL_SCHALTER) === true; } catch { return false; }
}
