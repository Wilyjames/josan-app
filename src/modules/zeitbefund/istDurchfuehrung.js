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

// 19.11.2026 · Bedingung M3 Nr. 3 (M3.paie sdii) — DER STUMME « fehler: ». Unter dem Schalter : fällt das Lesen der
// Bestätigung (oder findet sich die Schicht nicht), wird nichts versucht — aber die Maske sagte grün « Ist-Zeit
// freigegeben — … ». Ebenso, wenn die Durchführung nicht geschrieben werden konnte. Jetzt : eine Warnung. « fehler:
// kein_lohn » ist die Rollen-Garde (kein Versuch, kein Fehler) und bleibt, wie sie ist. AUS : wie heute.
export const IST_BESTAETIGUNG_UNLESBAR_TEXT = "Ist-Zeit freigegeben. Die Bestätigung konnte nicht gelesen werden — keine Durchführung gesetzt. Bitte neu laden und erneut prüfen.";
export const IST_DURCHFUEHRUNG_FEHLER_TEXT = "Ist-Zeit freigegeben. Die Durchführung konnte nicht gesetzt werden — bitte erneut versuchen.";
const istFehler = (x) => typeof x === "string" && x.startsWith("fehler: ") && x !== "fehler: kein_lohn";

/** Der Hinweis für die Maske nach dem Freigeben : der Text, wenn nichts gesetzt wurde, weil die Schicht nicht bestätigt ist
 *  oder (unter dem Schalter) ein Schritt fehlgeschlagen ist, sonst null. */
export function istDurchfuehrungHinweis(ergebnis) {
  const s = ergebnis && ergebnis.schritte;
  if (s && TEXTE[s.bestaetigung]) return TEXTE[s.bestaetigung];
  if (!s || !istDurchfuehrungAn()) return null;
  if (istFehler(s.bestaetigung)) return IST_BESTAETIGUNG_UNLESBAR_TEXT;
  if (istFehler(s.durchfuehrung)) return IST_DURCHFUEHRUNG_FEHLER_TEXT;
  if (s.durchfuehrung === IST_DURCHFUEHRUNG_WARTET) return IST_DURCHFUEHRUNG_WARTET_TEXT;
  if (s.bestaetigung === IST_DURCHFUEHRUNG_VON_HAND) return IST_DURCHFUEHRUNG_VON_HAND_TEXT;
  return null;
}

// 19.11.2026 · HF ist-durch R9 (Probe auf Staging, M6) — zwei Fälle sagten unter dem Schalter das Falsche :
//  · die Durchführung ging in die Warteschlange (500, Netz weg) : die Maske sagte grün, als wäre sie gesetzt.
//    Jetzt : « wartet » — sie ist noch nicht gesendet ; die Warteschlange sendet sie selbst nach (wie bisher).
//  · eine Durchführung « nicht durchgeführt » war schon von Hand gesetzt : sie bleibt (richtig), aber der Text sagte
//    « Schicht offen ». Jetzt : sie ist schon von Hand gesetzt und bleibt, wie sie ist.
//  Die Lesepanne der Woche (readWeek) gibt jetzt « fehler: … » → IST_BESTAETIGUNG_UNLESBAR_TEXT (oben). AUS : wie heute.
export const IST_DURCHFUEHRUNG_WARTET = "wartet: noch nicht gesendet";
export const IST_DURCHFUEHRUNG_WARTET_TEXT = "Ist-Zeit freigegeben. Die Durchführung ist noch nicht gesendet — sie wartet auf diesem Gerät und wird automatisch nachgesendet.";
export const IST_DURCHFUEHRUNG_VON_HAND = "schon: Durchführung von Hand gesetzt";
export const IST_DURCHFUEHRUNG_VON_HAND_TEXT = "Ist-Zeit freigegeben. Die Durchführung wurde schon von Hand gesetzt und bleibt, wie sie ist.";
