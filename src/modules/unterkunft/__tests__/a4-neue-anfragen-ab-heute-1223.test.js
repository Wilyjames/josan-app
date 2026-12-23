// A4 · 23.12.2026 — « Neue Anfragen » : ein vergangener Tag braucht kein Bett mehr ; die KW-Sicht behält alle Tage.
import { describe, it, expect, vi, afterEach } from "vitest";
import { neueAnfragen, ukBedarf } from "../ukBedarf.js";
const TAGE = [0, 1, 2, 3, 4, 5, 6];
const person = (name, tage) => ({ perDay: TAGE.map((t) => (tage.includes(t) ? { gemeldet: name, funktion: "SiPo" } : {})) });
const weeks = [{ tag: "KW52-2026", monday: "2026-12-21", blocks: [{ titles: TAGE.map((t) => (t < 5 ? "Übungsbau" : "")), days: TAGE.map((t) => (t < 5 ? { uhrzeit: "07:00-15:00" } : {})), pers: [person("Vorbei Test", [0, 1]), person("Halb Test", [0, 1, 3])] }] }];
afterEach(() => vi.useRealTimers());
describe("neueAnfragen", () => {
  it("am Mittwoch: nur wer noch kommt, nur mit den Tagen, die noch kommen", () => {
    vi.useFakeTimers({ now: new Date("2026-12-23T11:00:00+01:00"), toFake: ["Date"] });
    const l = neueAnfragen({ weeks, wochen: 1 });
    expect(l.map((p) => [p.name, p.tageText])).toEqual([["Halb Test", "Do"]]);
    expect(ukBedarf({ weeks }).personen).toHaveLength(2);
  });
});
