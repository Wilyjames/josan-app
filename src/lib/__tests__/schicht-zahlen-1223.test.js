import { describe, it, expect } from "vitest";
import { schichtZahlen, wochenStunden } from "../schichtZahlen1223.js";
import { computeWeek, weekEinsaetze } from "../woche.js";

const leer = () => ({ gemeldet: "", abgerechnet: "", funktion: "" });
const tag = (x) => ({ uhrzeit: "", kunde: "", anr: "", status: "", ...x });
const week = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Musterstadt"), mat: [],
  days: Array.from({ length: 7 }, (_, d) => tag(d < 3 ? { uhrzeit: "07:00 - 15:00", kunde: "Musterkunde", status: ["Erfolgreich", "", "Storniert"][d] } : {})),
  pers: ["Anna Beispiel", "Bernd Muster"].map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 3 ? { gemeldet: n, abgerechnet: "", funktion: "SIPO", auto: "" } : leer())) })) }] };

describe("bestätigt und geplant, une seule porte", () => {
  it("geplant = le nombre de la Wochenbilanz ; bestätigt = celui de computeWeek ; bestätigt ⊆ geplant", () => {
    const z = schichtZahlen(week);
    expect(z.geplant).toBe(computeWeek(week, undefined, { basis: "geplant" }).schichten);
    expect(z.bestaetigt).toBe(computeWeek(week).schichten);
    expect(z.nettoGeplant).toBe(computeWeek(week, undefined, { basis: "geplant" }).net);
    expect(z.geplant).toBeGreaterThan(0);
    expect(z.bestaetigt).toBeLessThanOrEqual(z.geplant);
  });
  it("une absence accordée sort des DEUX nombres", () => {
    const alle = schichtZahlen(week), ohne = schichtZahlen(week, (e) => e.name === "Anna Beispiel");
    expect(ohne.geplant).toBe(alle.geplant / 2);
    expect(ohne.bestaetigt).toBe(alle.bestaetigt / 2);
    expect(weekEinsaetze(week).length).toBeGreaterThan(alle.geplant);
  });
  it("sans semaine : 0, rien ne casse", () => expect(schichtZahlen(null)).toEqual({ geplant: 0, bestaetigt: 0, nettoGeplant: 0, nettoBestaetigt: 0 }));
  it("Kosten im Wochenplan : dieselben geplanten Stunden ; wer fehlt, steht daneben, nichts geht verloren", () => {
    const alle = weekEinsaetze(week).filter((e) => e.wirk.zaehlt || e.unbestaetigt), summe = alle.reduce((s, e) => s + e.net, 0), weg = (e) => e.name === "Anna Beispiel";
    expect(wochenStunden(week, alle).geplant).toBe(schichtZahlen(week).nettoGeplant);
    const w = wochenStunden(week, alle, weg);
    expect(w.geplant).toBe(schichtZahlen(week, weg).nettoGeplant);
    expect(w.ausfall).toBeGreaterThan(0);
    expect(w.geplant + w.ausfall).toBe(summe);
  });
});
