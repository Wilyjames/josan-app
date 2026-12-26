/**
 *  26.12.2026 (ZWILLING-SMART-2 ; planung:plan_ungeprueft_1226) · Was der Rechner nicht prüfen konnte, steht neben der Zahl : ohne Dokumente hält er eine Schicht
 *  für besetzt, der ein Nachweis fehlt. Die medizinischen allein (nachweise1226.js) : ihr eigener Satz. Ein kleines Blatt : « Start » lädt es mit.
 */
import { planUngeprueftAn } from "./schalter.js";

export const MEDIZIN_QUELLE = "Medizinische Nachweise";
const NACHWEIS_QUELLEN = ["Qualifikationen", "Mitarbeiter-Dokumente", "Schulungen"], liste = (l) => (Array.isArray(l) ? l : []);
/** @returns "" | Satz ; `V` : jedes Ergebnis mit { gelesen, nichtGelesen } */
export function ohneNachweise(V) {
  if (!planUngeprueftAn() || !V || V.gelesen !== true) return "";
  const fehlt = liste(V.nichtGelesen);
  return fehlt.some((q) => NACHWEIS_QUELLEN.includes(q)) ? "Ohne Nachweise gerechnet. Es können mehr Stunden offen sein."
    : fehlt.includes(MEDIZIN_QUELLE) ? "Medizinische Nachweise sind hier nicht geprüft. Es können mehr Stunden offen sein." : "";
}
/** Dieselbe Liste ohne die Quelle, die der Satz schon nennt (Schlüssel aus : unverändert). */
export const ohneMedizin = (l) => (planUngeprueftAn() ? liste(l).filter((q) => q !== MEDIZIN_QUELLE) : liste(l));
