// S2 25.12.2026 : die Tafel der klaren Sätze (voll1224/klarSatz1225.js). Erfundene Namen.
import { describe, it, expect } from "vitest";
import { klarSatz, klarSchon } from "../../modules/assistent/voll1224/klarSatz1225.js";
import { planFrei } from "../../modules/assistent/voll1224/planFrei.js";

const FAELLE = [
  ["einsatzleiter", "Trag ein, dass Max Muster für den 28.12.2026 zugesagt hat", "Max Muster hat für den 28.12.2026 zugesagt"],
  ["einsatzleiter", "Plane Musterstadt am 02.01.2027 von 7 bis 15 Uhr mit einer SA", "Leg in Musterstadt am 02.01.2027 von 7 bis 15 Uhr einen Posten SA an"],
  ["verwaltung", "Leg den SiPo-Schein von Max Muster in den Papierkorb", "Lösch den SiPo-Schein von Max Muster"],
  ["material", "Buch die Lieferung der Absperrbake", "Absperrbake ist geliefert"],
  ["material", "Buch 1 Absperrgitter in Musterstadt als Verlust", "1 Absperrgitter in Musterstadt verloren"],
  ["material", "Korrigier die Ausgabe an Max Muster: 8 Absperrgitter statt 10", "Korrigier die Ausgabe an Max Muster 8 Absperrgitter statt 10"],
  ["fahrgemeinschaft", "Nimm für die Fahrt nach Musterstadt am 28.12.2026 den Bus 6", "Die Fahrt nach Musterstadt am 28.12.2026 bekommt den Bus 6"],
  ["lnb", "Setz den Leistungsnachweis Testdorf auf dringend", "Setz die Priorität vom Leistungsnachweis Testdorf auf dringend"],
  ["lohn", "Trag die Stunden von Max Muster am 23.12.2026 wie im Plan ein", "Übernimm die Planzeit von Max Muster am 23.12.2026 als Ist"],
  ["chefin", "Merk dir das Wort: Kuli heißt Kleinwagen 7", "Merk dir das Wort Kuli für Kleinwagen 7"],
];
describe("klarer Satz", () => {
  it.each(FAELLE)("%s : %s", (drole, satz, neu) => { expect(klarSatz(satz, drole)).toBe(neu); expect(klarSatz(neu, drole)).toBe(null); });
  it("eine Frage, ein fremder Satz und eine Person ohne Büro bleiben, wie sie sind", () => {
    expect(klarSatz("Leg den Schein in den Papierkorb?", "verwaltung")).toBe(null); expect(klarSatz("Schick Max Muster eine Nachricht: Hallo", "chefin")).toBe(null); expect(klarSatz("Buch die Lieferung der Absperrbake", "mitarbeiter")).toBe(null);
  });
  it("die Unterschrift für ein Fahrzeug bleibt eine Anforderung", () => { expect(klarSchon("Fordere die Unterschrift von Max Muster für den Kombi 4 an")).toBe(true); });
  it("ein Nachweis oder Schlechtwetter ist keine Schicht", () => {
    const welt = { data: { stammdaten: { mitarbeiter: [{ id: "1", name: "Max Muster" }] }, weeks: [] } }, jetzt = new Date("2026-12-25T10:00:00Z");
    expect(planFrei("Trag für Max Muster Erste Hilfe ein, gültig bis 15.12.2028", { welt, jetzt })).toBe(null); expect(planFrei("Trag Schlechtwetter für Max Muster am 28.12.2026 ein", { welt, jetzt })).toBe(null);
  });
});
