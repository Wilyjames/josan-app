// Der Grund, nachgereicht (S2, 25.12.2026) : die nächste Zeile ergänzt die Karte, ein neuer Auftrag nicht.
import { describe, it, expect } from "vitest";
import { grundBleibt, grundNach } from "../../modules/assistent/voll1224/grundNach1225.js";
const x = (satz, text, mehr = {}) => [{ stand: "offen", befehl: { blockiert: true, buero: { satz }, pruefungen: [{ art: "halt", text }], ...mehr } }];
const URLAUB = x("Storniere den Urlaub von Max Muster", "Zum Stornieren fehlt der Grund. Zum Beispiel: Storniere den Urlaub von Max Muster: Reise fällt aus");
describe("der gesagte Grund bleibt", () => {
  it.each([["Sperr Kleinwagen 8: Bremse defekt", "Sperr Kleinwagen 8", "Sperr Kleinwagen 8: Bremse defekt"], ["Sperr Kleinwagen 8, weil die Bremse defekt ist", "Sperr Kleinwagen 8", "Sperr Kleinwagen 8, weil die Bremse defekt ist"], ["Nimm die Freigabe vom Leistungsnachweis Hanau zurück: falsche Stunden", "Nimm die Freigabe des Leistungsnachweises Hanau zurück: Aus Versehen freigegeben", "Nimm die Freigabe des Leistungsnachweises Hanau zurück: falsche Stunden"], ["Lösch die Schulung Erste Hilfe: doppelt", "Lösch die Schulung Erste Hilfe: doppelt", "Lösch die Schulung Erste Hilfe: doppelt"], ["Schreib Max Muster: Bitte melden", "Schick Max Muster eine Nachricht: Bitte melden", "Schick Max Muster eine Nachricht: Bitte melden"]])("%s", (roh, neu, soll) => { expect(grundBleibt(roh, neu)).toBe(soll); });
});
describe("der nachgereichte Grund", () => {
  it("hängt die Antwort an den Auftrag", () => {
    expect(grundNach("kommt doch zur Arbeit", { faden: URLAUB })).toBe("Storniere den Urlaub von Max Muster: kommt doch zur Arbeit");
    expect(grundNach("weil er doch kommt.", { faden: URLAUB })).toBe("Storniere den Urlaub von Max Muster: er doch kommt");
    expect(grundNach("doppelt eingetragen", { faden: x("Lösch die Schulung Erste Hilfe von Max Muster", "Warum soll sie weg? Zum Beispiel: Lösch die Schulung Erste Hilfe von Max Muster: doppelt eingetragen") })).toBe("Lösch die Schulung Erste Hilfe von Max Muster: doppelt eingetragen");
    expect(grundNach("Erika ist im Urlaub", { faden: x("Korrigier den Vorschlag „Bus tauschen“: Frist 15.01.2027", "Warum? Häng bitte den Grund an, zum Beispiel: … weil Erika im Urlaub ist") })).toBe("Korrigier den Vorschlag „Bus tauschen“: Frist 15.01.2027, weil Erika ist im Urlaub");
  });
  it("lässt Fragen, neue Aufträge und fertige Karten in Ruhe", () => {
    expect(grundNach("Wer arbeitet heute?", { faden: URLAUB })).toBeNull(); expect(grundNach("nein", { faden: URLAUB })).toBeNull(); expect(grundNach("Schick Max eine Nachricht", { faden: URLAUB, ordre: () => true })).toBeNull();
    expect(grundNach("doch da", { faden: x("Storniere den Urlaub", "Diese Person findet Wily nicht.") })).toBeNull(); expect(grundNach("doch da", { faden: [{ ...URLAUB[0], stand: "nein" }] })).toBeNull(); expect(grundNach("doch da", {})).toBeNull();
  });
  it("eine Frage zu jemand anderem ist nie der Grund (S1 25.12 : -16 Stunden bei Bruno, Grund « azk linus stand jetz »)", () => {
    const welt = { data: { stammdaten: { mitarbeiter: [{ id: "1", name: "Max Muster" }, { id: "2", name: "Erika Beispiel" }] } } }, k = x("azk max minus 16", "Dafür braucht es einen Grund. Zum Beispiel: Korrigiere das Zeitkonto von Max Muster um -5 Stunden: doppelt gezählt", { entwurf: { zeilen: [["Person", "Max Muster"]] } });
    for (const q of ["azk erika stand jetz", "resturlaub erika", "erika minus 4", "welche stunden hat erika"]) expect(grundNach(q, { faden: k, welt })).toBeNull();
    expect(grundNach("ausgezahlt", { faden: k, welt })).toBe("azk max minus 16: ausgezahlt"); expect(grundNach("neu gefragt", { faden: k, welt, frage: () => true })).toBeNull();
  });
});
