// ============================================================
//  H3 · tour 3 (06.11.2026), condition du coordinateur — LE REFUS DE LA
//  CASCADE EST NOMMÉ À L'ÉCRAN. Un constat de la Durchführung (posé ou
//  démenti) met à jour la Fahrgemeinschaft du conducteur, sans personne
//  devant (`fahrerAusfall` / `fahrerWiederDa`, durchfuehrung/repository.js) ;
//  sur un mois dont le Monatsabschluss n'est pas sûrement lu, les deux
//  magasins FG REFUSENT (« inconnu » vaut « fermé »). La cascade est
//  best-effort et avalait ce refus dans la console : la personne qui a posé
//  le constat croyait la FG à jour. Le refus d'un mois ILLISIBLE s'annonce
//  donc par la boîte que l'app monte déjà (FrageHost, lib/frage.js), une fois,
//  en allemand : ce qui n'a pas été changé, et pourquoi. Le refus d'un mois
//  CLOS et bien lu reste muet, comme avant (la règle connue de la maison).
// ============================================================
import { frage } from "../../lib/frage.js";

export const FG_KASKADE_TITEL = "Fahrgemeinschaft nicht angepasst";
const TEXT = {
  ausfall: "Der Fahrer wurde NICHT aus seiner Fahrgemeinschaft genommen: der Stand des Monatsabschlusses ist nicht lesbar und wird wie geschlossen behandelt. Bitte die Fahrgemeinschaft prüfen, sobald der Monatsabschluss wieder gelesen werden kann.",
  zurueck: "Der Fahrer wurde NICHT in seine Fahrgemeinschaft zurückgesetzt: der Stand des Monatsabschlusses ist nicht lesbar und wird wie geschlossen behandelt. Bitte die Fahrgemeinschaft prüfen, sobald der Monatsabschluss wieder gelesen werden kann.",
};

/** Annonce le refus d'un mois illisible (marque `angekuendigt`) ; ne lève jamais. */
export function fgKaskadeRefusMelden(e, was = "ausfall") {
  if (!e || !e.monatUnlesbar || e.angekuendigt) return;
  e.angekuendigt = true;
  try {
    frage({ titel: FG_KASKADE_TITEL, text: TEXT[was] || TEXT.ausfall, details: String(e.message || ""), gefahr: false,
      okLabel: "Verstanden", abbrechenLabel: "Schließen" }).catch(() => {});
  } catch { /* sans hôte : la question attend (lib/frage.js) */ }
}
