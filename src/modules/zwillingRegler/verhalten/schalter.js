// Z1 · fix 5 (13.12.2026) — la clé des COMPORTEMENTS du chapitre 6 dans les modules (Bestätigung, Durchführung,
// Zeitbefund, …). AUS (absente, ≠ « an », carte illisible) : aucun comportement rendu, la phrase reste « geplant ».
import { schalterAn } from "../../../data/backendFlag.js";

export const MODUL_VERHALTEN_SCHALTER = "zwilling:modul_verhalten_1213";
export function modulVerhaltenAn(o = {}) {
  if (o && typeof o.an === "boolean") return o.an;
  try { return schalterAn(MODUL_VERHALTEN_SCHALTER) === true; } catch { return false; }
}
