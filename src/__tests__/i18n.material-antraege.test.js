import { describe, expect, it } from "vitest";
import { ttFor } from "../i18n.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const CLES_CRITIQUES = [
  "Mein Material",
  "Alles im Blick. Alles sauber zurück.",
  "QR-Code scannen",
  "Material-QR-Code",
  "Antippen zum Öffnen oder Zurückbringen",
  "NOCH BEI MIR",
  "Ins Lager zurückbringen",
  "Diese Menge ist nicht im Lager verfügbar.",
  "Du kannst nicht mehr zurückgeben, als dir zugeordnet ist.",
  "SCHICHT-TAUSCH BEANTRAGEN",
  "VORSCHUSS BEANTRAGEN",
  "MEINE TAUSCHANTRÄGE",
  "MEINE VORSCHÜSSE",
  "Eigener Tausch-Bereich — zuständig ist die Einsatzleitung.",
  "Eigener Vorschuss-Bereich — zuständig sind Lohnbuchhaltung und Geschäftsführung.",
  "BERICHT JE BAUSTELLE (für Teamleitung & Geschäftsführung)",
  "Material je Baustelle: ausgegeben, zurückgegeben und noch offen. So ist klar, was wo ist und was ins Lager zurück muss.",
];

describe("traductions terrain Material / Anträge", () => {
  for (const langue of LANGUES) {
    it(`${langue}: aucune instruction critique ne retombe en allemand`, () => {
      for (const cle of CLES_CRITIQUES) expect(ttFor(langue, cle), cle).not.toBe(cle);
    });
  }
});

const CLES_NAVIGATION = [
  "GESCHÄFTSFÜHRUNG", "KOORDINATION", "STEUERUNG", "STATISTIK", "PLANUNG",
  "KOMMUNIKATION", "DATEIEN", "MEINE AUFGABEN", "FUHRPARK",
  "PERSONAL & KOSTEN", "VERWALTUNG", "Zahlen-Cockpit", "Berichte",
  "Koordination", "Alle Aufgaben", "Ziele", "Überwachung", "Cockpit",
  "Monat & Statistik", "Kosten & Erlöse", "Rentabilität je Baustelle",
  "Kosten-Zuordnung", "Kostenmodell", "Defizit-Analyse", "Wochenplan",
  "Wochen-Übersicht", "Wochenbilanz", "Baustellen-Postfach", "Kraftstoff",
  "Material", "Material-QR", "Leistungsnachweise", "Notation & Stellungnahme",
  "Bestätigungen", "Mitteilungen", "Anträge", "Eingang", "Meine Aufgaben",
  "Fahrzeugliste", "Auto ↔ Mitarbeiter", "TÜV & Wartung", "Ereignisse",
  "Fahrten je Fahrzeug", "Kfz-Kosten", "Dokumente & Scheine", "Schulungen",
  "Urlaub", "Kosten", "PSA & Kleidung", "Medizin. Unterlagen",
  "Lohn (automatisch)", "Lohnabrechnungen", "Lohn-Monat", "Stundenlöhne",
  "Speicher", "Stammdaten", "System-Health", "Mein Konto",
  "Mitarbeiter-Ansicht", "Abmelden", "Team-Modus", "Lokal", "Disposition",
  "Mitarbeiter",
];

describe("traductions de la navigation et de ses en-têtes", () => {
  for (const langue of LANGUES) {
    it(`${langue}: aucun libellé de navigation ne retombe en allemand`, () => {
      for (const cle of CLES_NAVIGATION) expect(ttFor(langue, cle), cle).not.toBe(cle);
    });
  }
});
