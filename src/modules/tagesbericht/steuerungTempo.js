// ============================================================
//  NETZ · STEUERUNG SCHNELL (M10, 04.12 ; lot P) — clé CLIENT propre `zwilling:steuerung_tempo_1204`, AUS par défaut, effective
//  seulement avec « Vorschläge des Netzes » (tagesbericht:netz). AN : « Simulieren » / « Zurücksetzen simulieren » passent par le
//  jumeau rapide (reglerSimulationSchnell.js : mêmes résultats à l'octet), par tranches (la page ne fige pas), avec progression et
//  « Abbrechen ». Absente, « aus », « AN » (seul « an » allume) : l'écran d'hier, l'ancien jumeau, à l'octet. Aucun appel serveur
//  neuf, aucune écriture : un calcul du navigateur. Fiche : docs/schalter/zwilling-steuerung-tempo-1204.md.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { tagesberichtNetzAn } from "./schalter.js";

export const STEUERUNG_TEMPO_SCHALTER = "zwilling:steuerung_tempo_1204";
export function steuerungTempoAn() {
  try { return tagesberichtNetzAn() && schalterAn(STEUERUNG_TEMPO_SCHALTER) === true; } catch { return false; }
}
export const TEMPO_TEXT = Object.freeze({
  laeuft: "Simulation läuft",
  fortschritt: "Fortschritt der Simulation",
  abbrechen: "Abbrechen",
  abgebrochen: "Simulation abgebrochen — nichts gespeichert, nichts an den Server gemeldet.",
});
/** La progression en pour cent (entier 0…100). */
export const prozent = (fertig, gesamt) => (gesamt > 0 ? Math.max(0, Math.min(100, Math.floor((100 * fertig) / gesamt))) : 0);
