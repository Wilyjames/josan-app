// FAUTE-A2-partiels-21 (audit 13.11 ; décision M1 07:48Z) — UN POINT ROUGE DE LA DURCHFÜHRUNG BLOQUE LA CLÔTURE NORMALE.
// L'en-tête de durchfuehrung/abschluss.js le promet (« Un point ROUGE empêche la clôture ») ; la Prüfung du mois ne
// regardait pas les constats ouverts. INTERRUPTEUR AUS `abschluss:durchfuehrung_sperre` : AN = un point
// « Durchführung festgestellt » s'ajoute à la Prüfung (konstatOffenImMonat, la même porte que le Lohn) ; tant qu'il
// est ouvert le mois n'est pas « bereit » ; « Trotzdem schließen » avec motif reste possible. AUS (Standard) : rien ne change.
// Runbook : docs/schalter/abschluss-durchfuehrung-sperre.md.
import { schalterAn } from "../../data/backendFlag.js";
export const DURCHFUEHRUNG_SPERRE = "abschluss:durchfuehrung_sperre";
export function durchfuehrungSperreAn() { try { return schalterAn(DURCHFUEHRUNG_SPERRE) === true; } catch { return false; } }
export function konstatPunkt(n) {
  return { id: "durchfuehrung", label: "Durchführung festgestellt", offen: Math.max(0, +n || 0),
    hinweis: "Schichten ohne Feststellung (Konstat offen) — ohne sie ist der Lohn nicht belegt." };
}
