// S1, 25.12.2026 (Chef : « mots professionnels et explicites ») — der Auftrag im Stil eines Büros (kanzleiStil1225.js) : die Grundform am Ende, der Tag doppelt gesagt. Erfundene Namen.
import { describe, it, expect, vi } from "vitest"; vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
import { kanzleiSatz, tageGerade } from "../../modules/assistent/kanzleiStil1225.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js"; import { bueroBefehl } from "../../modules/assistent/handelnBuero.js";
const N = ["Enno Sandmark", "Cleo Musterfeld", "Linus Tannreich", "Joris Fernbach", "Piet Entwurf", "Sverre Morgental"], O = ["Beispielhausen Bf", "Testdorf BÜ"], JETZT = new Date("2026-12-24T09:00:00Z");
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: N.map((name, i) => ({ id: "m" + i, name })), kunden: [], baustellenAdr: {} }, weeks: [{ monday: "2026-12-20T23:00:00Z", blocks: O.map((t) => ({ titles: [t], days: [], pers: [] })) }] } };
const karte = (satz, drole = "chefin") => { const z = { welt: WELT, kontext: { drole, person: { name: "Eva Probe" } }, jetzt: JETZT }, ordre = (x) => !!bueroBefehl(x, z), r = unterwegs(satz, { ...z, faden: [], ordre }), b = bueroBefehl(r.satz, z); return [r.satz, b && b.buero && b.buero.id, r.zeigt]; };
describe("Auftrag im Stil eines Büros", () => {
  it("der Tag steht einmal da", () => {
    expect(tageGerade("Piet Entwurf für morgen, Freitag, 25.12.2026, krankmelden")).toBe("Piet Entwurf am 25.12.2026 krankmelden");
    expect(tageGerade("Piet Entwurf für Donnerstag, 24.12.2026, und Freitag, 25.12.2026, krankmelden")).toBe("Piet Entwurf vom 24.12.2026 bis 25.12.2026 krankmelden");
    expect(tageGerade("für Montag, 21.12.2026, und Freitag, 25.12.2026, krankmelden")).not.toContain("bis");   // nicht hintereinander : kein Zeitraum erfinden
  });
  it.each([
    ["Sverre Morgental für morgen, Freitag, 25.12.2026, krankmelden.", "krank_eintragen", "25.12.2026"], ["Joris Fernbach von heute bis zum 27.12.2026 krankmelden.", "krank_eintragen", "bis zum 27.12.2026"],
    ["Piet Entwurf am Samstag, 26.12.2026, aus dem Einsatzplan nehmen.", "pl_raus", "26.12.2026"], ["Krankmeldung von Piet Entwurf bestätigen.", "urlaub_entscheiden", "Genehmige"], ["Urlaubsantrag von Joris Fernbach genehmigen.", "urlaub_entscheiden", "Joris Fernbach"],
    ["Termin mit Enno Sandmark am Dienstag, 29.12.2026, um 10 Uhr anlegen.", "aufgabe", "10 Uhr, bis 29.12.2026"], ["Aufgabe für Enno Sandmark anlegen: Reifen wechseln.", "aufgabe", "zu: Reifen wechseln"], ["Werkstatt-Termin für Kombi 3 am Dienstag, 29.12.2026, um 9 Uhr eintragen.", "termin", "Kombi 3"],
    ["Unterweisung Brandschutz für Cleo Musterfeld und Joris Fernbach am 07.01.2027 anlegen.", "schulung", "Dann lege eine Schulung für Joris Fernbach an: Brandschutz"], ["Zimmer im Haus Amsel für Piet Entwurf ab dem 28.12.2026 reservieren.", "uk_buchen", "Haus Amsel"],
    ["Bestellung über 20 Handlampen anlegen.", "mt_bestellen", "20 Handlampen"], ["Zwei Handlampen für die Baustelle Testdorf BÜ ausgeben.", "ausgabe_geben", "Testdorf BÜ"], ["Drei Funkgeräte von Testdorf BÜ zurückbuchen.", "mt_zurueck", "drei Funkgeräte"], ["Piet Entwurf den Kleinwagen 7 (XX-UE 106) zuweisen.", "fahrzeug", "Kleinwagen 7"],
  ])("%s → %s", (q, id, teil) => { const [satz, k, zeigt] = karte(q); expect(satz).toContain(teil); expect(k).toBe(id); expect(zeigt).toBe(q); });
  it("ersetzen, übertragen, Schaden, Dienstplan : der Satz des Hauses", () => {
    expect(kanzleiSatz("Cleo Musterfeld am Montag, 28.12.2026, in Testdorf BÜ durch Linus Tannreich ersetzen.", WELT)).toBe("Ersetze Cleo Musterfeld am 28.12.2026 in Testdorf BÜ durch Linus Tannreich");
    expect(kanzleiSatz("Die Schicht von Cleo Musterfeld am 28.12.2026 auf Linus Tannreich übertragen.", WELT)).toBe("Ersetze Cleo Musterfeld am 28.12.2026 durch Linus Tannreich");
    expect(kanzleiSatz("Schaden an Bus 6 melden: Spiegel abgebrochen", WELT)).toBe("Bus 6 ist kaputt: Spiegel abgebrochen"); expect(kanzleiSatz("Den Dienstplan für nächste Woche verschicken.", WELT)).toBe("Verschick den Dienstplan für nächste Woche");
  });
  it("Fragen, Verneintes, Rechnungen und zwei Aufträge in einem Satz bleiben, wie sie sind", () => {
    for (const q of ["Welche Mitarbeiter sind am 26.12.2026 aus dem Einsatzplan zu nehmen?", "Piet Entwurf nicht krankmelden.", "Mahnung an den Kunden Muster verschicken.", "Rechnung für Muster erstellen.", "Kann ich Piet Entwurf am 26.12.2026 aus dem Plan nehmen", "Piet Entwurf krankmelden und Enno Sandmark am 28.12.2026 einplanen."]) expect(kanzleiSatz(q, WELT), q).toBe(null);
  });
  it("Zuschläge sind keine Korrektur der Arbeitszeit", () => { const q = "Für Piet Entwurf den Nachtzuschlag für sechs Stunden am Samstag, 19.12.2026, eintragen."; const r = unterwegs(q, { welt: WELT, kontext: { drole: "lohnbuchhaltung", person: { name: "Eva Probe" } }, jetzt: JETZT, faden: [], ordre: () => false }); expect(String((r && r.satz) || "")).not.toMatch(/Arbeitszeit/u); });
});
