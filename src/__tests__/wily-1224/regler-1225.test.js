// Wily stellt ein (S2, 25.12.2026) : die Sätze, die Einheiten, und was kein Einstellen ist.
import { describe, it, expect } from "vitest";
import { reglerFrage, reglerOrdre, umrechnen, wertIm, REGLER1225_GESTEN } from "../../modules/assistent/voll1224/regler1225.js";
const welt = { data: { stammdaten: { mitarbeiter: [{ id: "1", name: "Max Muster" }] } } };
describe("Wily stellt den Zwilling ein", () => {
  it.each(["Stell die Frist für Zusagen auf 24 Stunden", "Setz das Gesamtziel auf 96 Prozent", "Verkürz die Frist für Tankbelege auf 1 Tag", "Setz die TÜV-Warnung auf 30 Tage", "Stell die Frist für Leistungsnachweise auf Standard"])("ein Auftrag : %s", (s) => { expect(reglerOrdre(s)).toBe(true); expect(reglerFrage(s)).toBe(false); });
  it.each(["Was ist gerade eingestellt?", "Welche Fristen gelten?", "Wie ist die Frist für Tankbelege eingestellt?", "Was passiert, wenn ich die Frist für Zusagen auf 24 Stunden stelle?", "Wie selbstständig ist der Zwilling?", "Welche Frist gilt für Vorschüsse?"])("eine Frage : %s", (s) => { expect(reglerFrage(s)).toBe(true); expect(reglerOrdre(s)).toBe(false); });
  it.each(["Setz die Frist für die Aufgabe Lager auf morgen", "Erinnere Max Muster in 2 Tagen an den Tankbeleg", "Wen haben wir neu eingestellt?", "Was passiert, wenn Max Muster morgen ausfällt?", "Bis wann läuft die Frist für die Rechnung?"])("keins von beiden : %s", (s) => { expect([reglerOrdre(s), reglerFrage(s)]).toEqual([false, false]); });
  it("nennt der Satz eine Person, geht es um ihren Fall, nicht um die Einstellung", () => { const g = REGLER1225_GESTEN.find((x) => x.id === "regler_setzen"); expect(g.passt("Setz eine Frist von 3 Tagen für den Leistungsnachweis von Max Muster", welt)).toBe(false); expect(g.passt("Setz die Frist für Leistungsnachweise auf 3 Tage", welt)).toBe(true); });
  it("rechnet um, was genau aufgeht, und fragt sonst nach", () => {
    expect(umrechnen(wertIm("auf 24 Stunden"), "tage")).toMatchObject({ wert: 1 }); expect(umrechnen(wertIm("auf 2 Tage"), "stunden")).toEqual({ wert: 48 }); expect(umrechnen(wertIm("auf eine Woche"), "werktage")).toMatchObject({ wert: 5 }); expect(umrechnen(wertIm("auf 30 Stunden"), "tage").fehlt).toBeTruthy(); expect(umrechnen(wertIm("auf 95 %"), "prozent")).toEqual({ wert: 95 }); expect(umrechnen(wertIm("auf 3 Tage"), "prozent").fehlt).toBeTruthy();
  });
});
