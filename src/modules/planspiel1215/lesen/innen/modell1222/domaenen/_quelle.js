// C4-PLAN-SOFORT · 23.12.2026 — LES SOURCES des bâtiments de W3 : leur mot simple et leur lecture. PUR.
// À part de _w3.js : _leer.js en a besoin aussi, et _w3.js importe _leer.js ; ensemble, les deux formaient un cycle au chargement.
import { istObj, istFehler } from "../../_innen.js";

/** Les mots simples des sources (jamais la clé technique). */
export const WORT = Object.freeze({
  antraege: "Anträge", abwesenheiten: "Abwesenheiten", schichten: "Wochenplan", mitarbeiter: "Mitarbeiter", baustellen: "Baustellen",
  rechnreg: "Rechnungsausgang", ergebnisse: "Kosten und Ergebnis der Baustellen", wirtschaft: "Projekte mit Vertrag und Ergebnis", belege: "Eingegangene Dateien", kostenOffen: "Kosten ohne Zuordnung", befunde: "Befunde",
  post: "Nachrichten", postfach: "Postfach deiner Abteilung", vonMitarbeitern: "Nachrichten der Mitarbeiter", unbestaetigt: "Bestätigungen", rueckzug: "Zurückgezogene Erinnerungen", verwaltung: "Dokumente der Mitarbeiter", personen: "Eintritt und Austritt", schulungen: "Schulungen",
  abweichungen: "Abweichungen", einweisungen: "Einweisungen", auditmappen: "Audit-Mappen", noten: "Bewertungen und Stellungnahmen", unfaelle: "Unfälle",
  meldungen: "Signale", konten: "Konten", projekte: "Projekte", nachtraege: "Nachträge",
});

/** Une source : ce que l'hôte a lu, ou null (absente, en erreur). `art` : "liste" | "objekt". */
export function quelle(gelesen, name, art = "liste") {
  const v = istObj(gelesen) ? gelesen[name] : null;
  if (v == null || istFehler(v)) return null;
  return art === "liste" ? (Array.isArray(v) ? v.filter(istObj) : null) : istObj(v) ? v : null;
}
