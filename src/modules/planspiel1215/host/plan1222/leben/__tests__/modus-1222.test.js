// PLAN 1222 · LEBEN — banc du contrat des quatre modes.
import { beforeEach, describe, it, expect, vi } from "vitest";
import { LINIE, MODI, _modusLeer, modusBeenden, modusHoeren, modusLage, modusStarten, modusZeit, zurueckZuJetzt } from "../modus.js";

beforeEach(() => _modusLeer());
describe("die vier Modi", () => {
  it("vier, jeder mit Name, Zeichen, Linie, Satz und Legende; keiner sieht aus wie ein anderer", () => {
    expect(Object.values(MODI).map((m) => m.name)).toEqual(["Jetzt", "Verlauf", "Simulation", "Vorschau"]);
    for (const k of ["zeichen", "linie", "satz", "legende"]) expect(new Set(Object.values(MODI).map((m) => m[k])).size).toBe(4);
    for (const m of Object.values(MODI)) expect(m.linie in LINIE).toBe(true);
  });
  it("Ruhe ist „Jetzt“; starten, ändern, beenden; immer nur einer", () => {
    const gehoert = [], ab = modusHoeren((l) => gehoert.push(`${l.id}|${l.uhr}`)), aus1 = vi.fn(), aus2 = vi.fn();
    expect(modusLage()).toMatchObject({ id: "jetzt", ruhe: true, titel: null });
    const a = modusStarten("verlauf", { titel: "Gestern", uhr: "21.12., 05:40", beenden: aus1 }); a.aendern({ uhr: "21.12., 05:41" }); a.aendern({ uhr: "21.12., 05:41" });
    expect(modusLage()).toMatchObject({ id: "verlauf", ruhe: false, titel: "Gestern", uhr: "21.12., 05:41", kannBeenden: true });
    const b = modusStarten("simulation", { titel: "Fall A", beenden: aus2 });
    expect(aus1).toHaveBeenCalledTimes(1); expect(a.an()).toBe(false); a.aendern({ uhr: "x" }); a.beenden(); expect(modusLage().id).toBe("simulation");
    b.beenden(); b.beenden(); expect(aus2).toHaveBeenCalledTimes(1); expect(modusLage().ruhe).toBe(true); expect(modusBeenden()).toBe(false);
    expect(gehoert).toEqual(["verlauf|21.12., 05:40", "verlauf|21.12., 05:41", "jetzt|null", "simulation|null", "jetzt|null"]); ab();
  });
  it("„Jetzt“ und Unbekanntes lassen sich nicht starten; ein Fehler beim Aufräumen hält niemanden fest", () => {
    expect(() => modusStarten("jetzt")).toThrow(); expect(() => modusStarten("x")).toThrow();
    const e = vi.spyOn(console, "error").mockImplementation(() => {}); modusStarten("vorschau", { beenden() { throw new Error("x"); } }); modusBeenden(); expect(modusLage().id).toBe("jetzt"); e.mockRestore();
  });
  it("eine andere Woche im Kopf ist Verlauf oder Vorschau; ein gestarteter Modus geht vor; zurück räumt beides", () => {
    const heim = vi.fn(() => modusZeit({ jetzt: true })); modusZeit({ jetzt: false, art: "vergangenheit", kw: "KW 50" }, heim); expect(modusLage()).toMatchObject({ id: "verlauf", titel: "KW 50", quelle: "woche" });
    modusStarten("simulation", { titel: "Fall B" }); expect(modusLage().id).toBe("simulation"); modusBeenden(); expect(modusLage().id).toBe("verlauf");
    modusZeit({ jetzt: false, art: "vorschau", kw: "KW 1" }, heim); expect(modusLage().id).toBe("vorschau"); modusStarten("simulation"); zurueckZuJetzt(); expect(heim).toHaveBeenCalledTimes(1); expect(modusLage().ruhe).toBe(true);
  });
});
