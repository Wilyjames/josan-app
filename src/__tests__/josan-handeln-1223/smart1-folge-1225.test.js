// ZWILLING-SMART-1, 25.12.2026 : der zweite Schritt nach einer Karte. Erfundene Welt.
import { describe, it, expect } from "vitest"; import { smart1Folge } from "../../modules/assistent/voll1224/smart1Saetze1225.js";
const jetzt = new Date("2026-12-24T09:00:00Z"), MIR = "Leg mir eine Aufgabe an: Lampen zählen, bis 28.12.2026", V = "Weise der Verwaltung eine Aufgabe zu: Nachweise prüfen, bis 28.12.2026";
const FAELLE = [
  [MIR, "und eine für den Fuhrpark: Reifen zählen bis Freitag", "Weise dem Fuhrpark eine Aufgabe zu: Reifen zählen, bis 25.12.2026"],
  [MIR, "und dem Fuhrpark auch", "Weise dem Fuhrpark eine Aufgabe zu: Lampen zählen, bis 28.12.2026"], [V, "und morgen auch", "Weise der Verwaltung eine Aufgabe zu: Nachweise prüfen, bis 25.12.2026"],
  [V, "und noch eine: Ablage sortieren", "Weise der Verwaltung eine Aufgabe zu: Ablage sortieren"], [V, "und eine für mich: Ablage sortieren", "Leg mir eine Aufgabe an: Ablage sortieren"],
  ["Erinnere die Verwaltung an die offenen Nachweise", "und den Fuhrpark auch", "Erinnere den Fuhrpark an die offenen Nachweise"], ["Frag den Fuhrpark, ob Kombi 3 frei ist", "und die Verwaltung auch", "Frag die Verwaltung, ob Kombi 3 frei ist"],
  ["Setz das Wochenziel für den Fuhrpark: Alle Reifen gewechselt", "und für die Verwaltung: Ablage leer", "Setz das Wochenziel für die Verwaltung: Ablage leer"],
];
describe("der zweite Schritt", () => {
  it.each(FAELLE)("%s ⇒ %s", (davor, q, soll) => { expect(smart1Folge(q, davor, { jetzt })).toEqual({ satz: soll }); });
  it.each([[MIR, "und wer fehlt morgen?"], [MIR, "und Dario Beispiel auch"], ["Setz meinen Status auf Pause", "und den Fuhrpark auch"], [null, "und den Fuhrpark auch"], [MIR, "Aufgabe an den Fuhrpark: Reifen"], [MIR, "und die Rechnung schicken"]])("wird nicht geraten : %s ⇒ %s", (davor, q) => { expect(smart1Folge(q, davor, { jetzt })).toBe(null); });
});
