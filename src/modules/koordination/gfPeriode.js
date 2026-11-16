// ============================================================
//  GF-06 · PÉRIODE DU GF-COCKPIT (train 41, C1a, M2.a2-durch, 14.11.2026 ; source
//  fix/luecken-statistik @e897795485 « Rest K1-QUARTAL », K4 · Audit 27-5/27-6/27-9/27-10,
//  réécrite sur le gel 39).
//
//  Le Zahlen-Cockpit de la Geschäftsführung chiffre aujourd'hui l'ANNÉE EN COURS, par la même
//  fonction que la Statistik « Jahr » (firmenkosten.js, décision du 26.10). Sous
//  read_from["gf:cockpit_periode"] = "an", la GF choisit Monat / Quartal / Jahr et avance ou
//  recule d'une période (‹ ›) ; la Wochen-Übersicht ouvre la Quartalsbilanz pour qui a `rentab` ;
//  le « Gesamt » de la vue Monat dit sa période. AUS (défaut) : rien de tout cela, l'écran
//  d'aujourd'hui.
//
//  `periodeSchritt` suit la règle de `verschiebe` (StatistikBereich) : le PREMIER du mois avant
//  de changer de mois ou d'année, un Quartal = trois mois. Elle vit ici, dans le couloir du
//  GF-Cockpit, pour ne pas écrire dans statistik/logic.js (couloir C2a) ; le jour où la
//  Statistik l'exporte, ce fichier la réexporte.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const GF_COCKPIT_PERIODE_SCHALTER = "gf:cockpit_periode";
export const GF_COCKPIT_PERIODEN = Object.freeze(["monat", "quartal", "jahr"]);

/** Le seul lecteur de l'interrupteur (AUS par défaut, et en cas d'erreur). */
export function gfCockpitPeriodeAn() {
  try { return schalterAn(GF_COCKPIT_PERIODE_SCHALTER) === true; } catch { return false; }
}

/** Le pas d'une période depuis `anker` (Date ou ISO), `richtung` = -1 ou +1. Une date illisible
 *  rend aujourd'hui. Ne modifie jamais `anker`. */
export function periodeSchritt(anker, periode, richtung) {
  const d = new Date(anker);
  if (isNaN(d)) return new Date();
  const r = richtung < 0 ? -1 : 1;
  if (periode === "tag") d.setDate(d.getDate() + r);
  else if (periode === "woche") d.setDate(d.getDate() + 7 * r);
  else if (periode === "monat" || periode === "quartal") { d.setDate(1); d.setMonth(d.getMonth() + r * (periode === "quartal" ? 3 : 1)); }
  else { d.setDate(1); d.setFullYear(d.getFullYear() + r); }
  return d;
}
