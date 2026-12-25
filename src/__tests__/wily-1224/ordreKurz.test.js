// S5 · 25.12.2026 — « erinner alle … », « schick plan morgen » : l'ordre en trois mots devient la phrase que Wily sait préparer ; une question n'en devient jamais un.
import { describe, it, expect } from "vitest"; import { ordreKurz } from "../../lib/assistent/ordreKurz1224.js";
const W = { personen: ["Enno Sandmark", "Alba Testmann", "Bruno Probst"], baustellen: ["Testdorf BÜ", "Musterstadt Gbf"], kunden: [] }, k = (q, drole = "master") => ordreKurz(q, { woerter: W, drole, jetzt: new Date("2026-12-25T10:00:00Z") });
describe("l'ordre court", () => {
  it.each([
    ["schick plan morgen", "Schick den Plan für morgen."], ["plan schicken nächste woche", "Schick den Plan für nächste Woche."], ["plan raus an alle", "Schick den Plan an alle"], ["plan kw 53 schicken", "Schick den Plan für die KW 53."],
    ["enno raus morgen", "Nimm Enno Sandmark morgen aus dem Plan."], ["enno montag testdorf", "Plane Enno Sandmark am montag in Testdorf BÜ."], ["schicht absagen testdorf freitag", "Sag die Schicht in Testdorf BÜ am freitag ab."],
    ["erinner bestätigung", "Erinnere alle, die noch nicht bestätigt haben."], ["erinner alle führerschein", "Erinnere alle, deren Nachweis bald abläuft."], ["unterweisung alle erinnern", "Schick allen eine Nachricht: Bitte mach deine Unterweisung in der App."],
    ["krankmeldung bruno bis freitag", "Trag eine Krankmeldung für Bruno Probst ein bis freitag"], ["neuer mitarbeiter anlegen", "Leg einen neuen Mitarbeiter an"], ["adresse alba ändern", "Ändere die Adresse von Alba Testmann."],
    ["stundensatz alba 19,50", "Setz den Stundensatz von Alba Testmann auf 19,50 €"], ["stundensatz alba 19,50 ab januar", "Setz den Stundensatz von Alba Testmann auf 19,50 € ab januar"], ["lohn freigeben november", "Gib alle Löhne im november frei"], ["abrechnung schicken alle", "Schick allen ihre Lohnabrechnung"],
    ["enno fährt mit alba morgen", "Setz Enno Sandmark morgen in das Auto von Alba Testmann."], ["abfahrt morgen 5:30 musterstadt", "Verschiebe die Abfahrt nach Musterstadt Gbf morgen auf 5:30 Uhr."], ["kombi 4 in die werkstatt", "Lege einen Werkstatt-Termin für kombi 4 an"],
    ["2 helme für enno", "Bereite die Ausgabe vor: 2 Helme für Enno Sandmark"], ["rückgabe helm alba", "Hol Helm von Alba Testmann zurück"], ["ln musterstadt schicken", "Bereite die Leistungsnachweise für Musterstadt Gbf vor."],
    ["projekt übung eins verlängern bis märz", "Verlängere das Projekt übung eins bis 31.03.2027."], ["bericht november erstellen", "Bereite den Monatsbericht für november vor."],
  ])("« %s »", (q, soll) => { expect(k(q)).toBe(soll); });
  it.each(["enno morgen testdorf?", "wo ist enno morgen", "hat enno die abrechnung", "plan morgen", "enno morgen", "enno nicht in testdorf morgen", "ist enno raus morgen", "krank", "2 stunden für enno", "lohn freigeben", "abrechnung enno", "projekt übung eins bis märz", "Wer fährt mit Alba morgen"])("pas un ordre : « %s »", (q) => expect(k(q)).toBe(null));
  it("le Mitarbeiter : « urlaub januar » ; jamais un ordre du bureau", () => { expect(k("urlaub januar", null)).toBe("Ich möchte Urlaub im Januar"); expect(k("urlaub", null)).toBe("Ich möchte Urlaub"); expect(k("urlaub enno", null)).toBe(null); expect(k("schick plan morgen", null)).toBe(null); });
});
