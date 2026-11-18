// ============================================================
//  18.11.2026 · LOHN — Ticket M6 : die Istzeit der Lohnbuchhaltung holt NUR die Durchführung nach.
//  Beweis ROLLBACK (R9) : der Schritt ① (stellvertretende Bestätigung) wird der Rolle lohn verweigert (42501,
//  Recht « Bestätigungen (stellvertretend) »). Dieses Recht zu geben wäre eine Rechteänderung — Entscheid M6 :
//  die Bestätigung bleibt beim Disponenten. Unter diesem Schalter :
//   · die Schicht ist « bestaetigt » → nur die Durchführung « durchgeführt » wird nachgeholt (STRENG, Entscheid M6 18.11)
//     (durchfuehrungRepository.setzen, wie bisher : ein Stand, den ein Mensch gesetzt hat, wird nie überschrieben) ;
//   · die Bestätigung fehlt (« offen »), die Schicht ist abgelehnt oder « pendeln » → NICHTS wird versucht ;
//     der Bericht sagt es, die Maske zeigt es deutlich.
//   · die stellvertretende Bestätigung durch die Rolle lohn ist geschlossen, auch wenn lohn:ist_schritte_schreiben_1117 AN ist.
//  Schalter lohn:ist_durchfuehrung_schreiben_1118 (app_config.read_from = "an") ; AUS = wie heute.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const IST_DURCHFUEHRUNG_SCHALTER = "lohn:ist_durchfuehrung_schreiben_1118";
export function istDurchfuehrungAn() { return lohnEntscheidAn(IST_DURCHFUEHRUNG_SCHALTER); }
export const IST_BESTAETIGUNG_FEHLT = "fehlt: Bestätigung durch den Disponenten";
export const IST_SCHICHT_ABGELEHNT = "nicht bestätigt: abgelehnt";
export const IST_SCHICHT_PENDELN = "nicht bestätigt: pendeln";
export const IST_BESTAETIGUNG_FEHLT_TEXT = "Ist-Zeit freigegeben. Schicht offen — die Bestätigung macht der Disponent. Keine Durchführung gesetzt.";
export const IST_SCHICHT_ABGELEHNT_TEXT = "Ist-Zeit freigegeben. Schicht abgelehnt — keine Durchführung gesetzt.";
export const IST_SCHICHT_PENDELN_TEXT = "Ist-Zeit freigegeben. Schicht nicht bestätigt (pendeln) — keine Durchführung gesetzt.";

/** Unter dem Schalter : der Grund, warum die Durchführung NICHT nachgeholt wird (Status der Bestätigung), sonst null. */
export function istNichtBestaetigt(st) {
  const s = st && st.st;
  if (s === "bestaetigt") return null;
  if (s === "abgelehnt") return IST_SCHICHT_ABGELEHNT;
  if (s === "pendeln") return IST_SCHICHT_PENDELN;
  return IST_BESTAETIGUNG_FEHLT;   // offen, unbekannt, ohne Eintrag : nichts setzen
}
const TEXTE = { [IST_BESTAETIGUNG_FEHLT]: IST_BESTAETIGUNG_FEHLT_TEXT, [IST_SCHICHT_ABGELEHNT]: IST_SCHICHT_ABGELEHNT_TEXT, [IST_SCHICHT_PENDELN]: IST_SCHICHT_PENDELN_TEXT };

/** Der Hinweis für die Maske nach dem Freigeben : der Text, wenn nichts gesetzt wurde, weil die Schicht nicht bestätigt ist, sonst null. */
export function istDurchfuehrungHinweis(ergebnis) {
  const s = ergebnis && ergebnis.schritte;
  return (s && TEXTE[s.bestaetigung]) || null;
}
