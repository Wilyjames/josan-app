// MA-DESIGN-2b · Fragment « Plan » du monde palette : la semaine KW 46 de
// MA-13 se lit, par les fonctions de la prod, comme sur ecrans/plan.png.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { planPalette, PALETTE_ICH } from "../seedPalette.plan.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { wochenStatus } from "../../bestaetigung/logic.js";

describe("MA-DESIGN-2b · seedPalette.plan", () => {
  const { week, conf2 } = planPalette();
  const meine = weekEinsaetze(week).filter((e) => e.name === PALETTE_ICH);
  const map = wochenStatus(week, {}, conf2);
  const st = (tag) => { const e = meine.find((x) => x.tag === tag); return map.get(e.id) || { st: "offen" }; };

  it("sechs Einsätze Mo–Sa, Sonntag frei, Do storniert, Sa Nacht + kritisch", () => {
    expect(meine.map((e) => e.tag).sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(meine.find((e) => e.tag === 3).wirk.zaehlt).toBe(false);
    const sa = meine.find((e) => e.tag === 5);
    expect([sa.uhrzeit, !!sa.kritisch]).toEqual(["21:00-05:00", true]);
    expect(meine.find((e) => e.tag === 2).auto).toBeTruthy();
  });
  it("Antworten wie auf dem Bild : Mo/Di bestätigt (Di nur Uhrzeit), Mi neu zu bestätigen, Fr/Sa offen", () => {
    expect(st(0).st).toBe("bestaetigt");
    expect([st(1).st, st(1).uhrzeitAlt]).toEqual(["bestaetigt", "06:30-15:30"]);
    expect(st(2).st).toBe("geaendert");
    expect(st(4).st).toBe("offen");
    expect(st(5).st).toBe("offen");
  });
  it("nur Daten, kein Netz, kein Konto", () => {
    const s = readFileSync(new URL("../seedPalette.plan.js", import.meta.url), "utf8");
    expect(s).not.toMatch(/supabase|fetch\(|auth\.|localStorage|sSet\(/);
  });
});
