// ============================================================
//  18.11.2026 · LOHN — Ticket M6 : die Istzeit der Lohnbuchhaltung holt NUR die Durchführung nach.
//  Beweis ROLLBACK (R9) : der Schritt ① (stellvertretende Bestätigung) wird der Rolle lohn verweigert (42501,
//  Recht « Bestätigungen (stellvertretend) »). Dieses Recht zu geben wäre eine Rechteänderung — Entscheid M6 :
//  die Bestätigung bleibt beim Disponenten. Unter diesem Schalter :
//   · die Schicht ist bestätigt (oder hat schon eine Antwort) → nur die Durchführung « durchgeführt » wird nachgeholt
//     (durchfuehrungRepository.setzen, wie bisher : ein Stand, den ein Mensch gesetzt hat, wird nie überschrieben) ;
//   · die Bestätigung fehlt (« offen ») → NICHTS wird versucht ; der Bericht sagt es, die Maske zeigt es deutlich.
//   · die stellvertretende Bestätigung durch die Rolle lohn ist geschlossen, auch wenn lohn:ist_schritte_schreiben_1117 AN ist.
//  Schalter lohn:ist_durchfuehrung_schreiben_1118 (app_config.read_from = "an") ; AUS = wie heute.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const IST_DURCHFUEHRUNG_SCHALTER = "lohn:ist_durchfuehrung_schreiben_1118";
export function istDurchfuehrungAn() { return lohnEntscheidAn(IST_DURCHFUEHRUNG_SCHALTER); }
export const IST_BESTAETIGUNG_FEHLT = "fehlt: Bestätigung durch den Disponenten";
export const IST_BESTAETIGUNG_FEHLT_TEXT = "Ist-Zeit freigegeben. Die Schicht ist noch nicht bestätigt — die Bestätigung macht der Disponent. Die Durchführung wurde nicht gesetzt.";

/** Der Hinweis für die Maske nach dem Freigeben : der Text, wenn die Bestätigung fehlte, sonst null. */
export function istDurchfuehrungHinweis(ergebnis) {
  const s = ergebnis && ergebnis.schritte;
  return s && s.bestaetigung === IST_BESTAETIGUNG_FEHLT ? IST_BESTAETIGUNG_FEHLT_TEXT : null;
}
