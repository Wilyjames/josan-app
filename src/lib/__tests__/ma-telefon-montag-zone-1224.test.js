// MA-TELEFON 24.12.2026 (K7) — le lundi rangé « minuit à Berlin » reste lundi sur un téléphone réglé ailleurs.
import { afterEach, describe, expect, it } from "vitest";
import process from "node:process";
import { dayDate, isoDay, montagLokal, weekLabel, weekTagFor } from "../dates.js";

const TZ = process.env.TZ;
afterEach(() => { if (TZ === undefined) delete process.env.TZ; else process.env.TZ = TZ; });
const ZONEN = ["Europe/Berlin", "Europe/London", "Atlantic/Azores", "America/New_York", "America/Los_Angeles", "Europe/Bucharest", "Europe/Istanbul", "Asia/Tokyo"];
const WOCHEN = [["2026-12-20T23:00:00.000Z", "2026-12-21", "21.12-27.12.26"], ["2026-07-12T22:00:00.000Z", "2026-07-13", "13.07-19.07.26"], ["2026-10-18T22:00:00.000Z", "2026-10-19", "19.10-25.10.26"]];

describe.each(ZONEN)("téléphone à %s", (zone) => {
  it("la semaine garde ses sept jours, son nom et son étiquette", () => {
    process.env.TZ = zone;
    for (const [iso, mo, tag] of WOCHEN) {
      const t = Date.parse(mo + "T00:00:00Z");
      for (let i = 0; i < 7; i += 1) expect(isoDay(dayDate(iso, i)), `${iso} +${i}`).toBe(new Date(t + i * 86400000).toISOString().slice(0, 10));
      expect(weekTagFor(iso)).toBe(tag); expect(weekLabel({ monday: iso })).toContain(mo.slice(8, 10) + "." + mo.slice(5, 7));
    }
  });
  it("un lundi posé sur ce téléphone, un autre jour, un instant quelconque : rendus tels quels", () => {
    process.env.TZ = zone;
    for (const d of [new Date(2026, 11, 21), new Date(2026, 11, 24), new Date("2026-12-24T14:15:00Z")]) expect(montagLokal(d).getTime()).toBe(d.getTime());
    expect(montagLokal(null)).toBe(null);
  });
});
it("à Berlin : l'instant ne bouge jamais", () => { process.env.TZ = "Europe/Berlin"; for (const [iso] of WOCHEN) expect(montagLokal(iso).toISOString()).toBe(iso); });
