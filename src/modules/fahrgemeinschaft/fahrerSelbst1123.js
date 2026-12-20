// ============================================================
//  N°606 · d3-21 (23.11.2026) — LE CONDUCTEUR NE SE PRÉVIENT PAS LUI-MÊME.
//
//  `empfangBestaetigen` taisait la cloche « Mitfahrer bestätigt » seulement
//  quand le conducteur confirmait par son maId. Confirmé par son NOM seul
//  (maId absent), il recevait « <lui> kommt mit » dans sa propre cloche.
//
//  Sous read_from["fahrgemeinschaft:fahrer_nicht_selbst_1123"] === "an" (AUS par
//  défaut ; fiche docs/schalter/fahrgemeinschaft-fahrer-nicht-selbst-1123.md) :
//  sans maId, le conducteur est reconnu par son nom (casse et blancs ignorés,
//  comme `norm2`). AUS = rien ne change.
//  Fichier NEUF : repository.js garde son nombre de lignes (remplacement).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const FAHRER_NICHT_SELBST_SCHALTER = "fahrgemeinschaft:fahrer_nicht_selbst_1123";
const n = (s) => String(s || "").trim().toLowerCase();

/** Vrai quand c'est le conducteur lui-même qui confirme sans maId (clé AN seulement). */
export function fahrerSelbstPerName(fg, { maId = null, name = "" } = {}) {
  let an; try { an = schalterAn(FAHRER_NICHT_SELBST_SCHALTER) === true; } catch { an = false; }
  if (!an || !fg || !fg.fahrer || maId) return false;
  return !!n(name) && n(name) === n(fg.fahrer.name);
}
