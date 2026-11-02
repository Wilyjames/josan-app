// ============================================================
//  R3.3 Einsatzsteuerung — DER MONTAG, WIE DIE APP IHN SPEICHERT.
//
//  `monday` steht im Plan als Zeitstempel: `m.toISOString()` eines lokalen
//  Mitternachts-Montags (App.jsx, lib/woche.js packWeek). In Berlin ist das
//  « 2026-08-16T22:00:00.000Z » fuer Montag, den 17.08.2026 — die ersten zehn
//  Zeichen nennen den SONNTAG. `dayDateVon` (logic.js) las nur diese zehn
//  Zeichen: die ganze Woche rutschte um einen Tag nach vorn.
//  Folgen: der Austritt liess die Dienstags-Schicht nach dem Stichtag stehen
//  (« behalten »), und der Wochenbefund pruefte Urlaub/Abwesenheit am Vortag.
//
//  Fixtures erfunden, keine personenbezogenen Daten.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { austrittSchichten, wochenBefund, planungsKontext } from "../logic.js";

const TZ = process.env.TZ;
afterEach(() => { process.env.TZ = TZ; });

const woche = (monday) => ({
  tag: "17.08-23.08.26", monday,
  blocks: [{
    addr: "", titles: Array(7).fill("Nordstrecke"), days: [],
    pers: [{ perDay: [null, { gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] }],
  }],
});

describe("R3.3 · Montag als gespeicherter Zeitstempel (Europe/Berlin)", () => {
  it("Sommerzeit: Dienstag 18.08 nach Stichtag 17.08 wird entfernt", () => {
    process.env.TZ = "Europe/Berlin";
    const r = austrittSchichten([woche("2026-08-16T22:00:00.000Z")],
      { name: "Max Beispiel", maId: "m1", stichtag: "2026-08-17" });
    expect(r.entfernen.map((e) => e.datum)).toEqual(["2026-08-18"]);
    expect(r.behalten).toEqual([]);
  });

  it("Woche der Zeitumstellung (KW44, Montag 26.10.2026, Winterzeit)", () => {
    process.env.TZ = "Europe/Berlin";
    const w = woche("2026-10-25T23:00:00.000Z");
    const r = austrittSchichten([w], { name: "Max Beispiel", maId: "m1", stichtag: "2026-10-26" });
    expect(r.entfernen.map((e) => e.datum)).toEqual(["2026-10-27"]);
  });

  it("Wochenbefund sieht den Urlaub am richtigen Tag", () => {
    process.env.TZ = "Europe/Berlin";
    const kontext = planungsKontext({
      stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }] }, qualis: [],
      antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "m1", name: "Max Beispiel",
        von: "2026-08-18", bis: "2026-08-18" }],
    });
    const wb = wochenBefund(kontext, woche("2026-08-16T22:00:00.000Z"));
    expect(wb.zahlen.a).toBeGreaterThan(0);
    expect(JSON.stringify(wb.schichten[0].a)).toMatch(/urlaub/i);
  });
});
