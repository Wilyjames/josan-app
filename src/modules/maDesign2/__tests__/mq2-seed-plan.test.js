// MA-DESIGN-2b · Fragment « Plan » du monde palette : la semaine KW 46 de
// MA-13 se lit, par les fonctions de la prod, comme sur ecrans/plan.png.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { planPalette, waPalette, PALETTE_ICH } from "../seedPalette.plan.js";
import { fgDerSchicht } from "../../maHeute/logic.js";
import { wKey } from "../../bestaetigung/logic.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { wochenStatus } from "../../bestaetigung/logic.js";

const MO_10 = new Date("2026-11-09T10:00:00");   // plan.png
const SO_08 = new Date("2026-11-08T08:00:00");   // heute-frei.png

describe("MA-DESIGN-2b · seedPalette.plan", () => {
  const { week, conf2 } = planPalette(undefined, MO_10);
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
  it("Fahrgemeinschaft Mi. 11.11. : MA-13 fährt, 06:15, Depot ; gefunden wie im Blatt (fgDerSchicht)", () => {
    const { week, fahrgemeinschaften } = planPalette(undefined, MO_10);
    const mi = weekEinsaetze(week).find((e) => e.name === PALETTE_ICH && e.tag === 2);
    const f = fgDerSchicht(fahrgemeinschaften.fahrgemeinschaften, { maId: "ma-13", name: PALETTE_ICH, datum: "2026-11-11", baustelle: mi.baustelle });
    expect(f && f.binFahrer).toBe(true);
    expect(f.fg.abfahrtEmpfohlen).toBe("06:15");
    const mo = weekEinsaetze(week).find((e) => e.name === PALETTE_ICH && e.tag === 0);
    const fm = fgDerSchicht(fahrgemeinschaften.fahrgemeinschaften, { maId: "ma-13", name: PALETTE_ICH, datum: "2026-11-09", baustelle: mo.baustelle });
    expect([fm.binFahrer, fm.fg.fahrer.name, fm.zugesagt]).toEqual([false, "MA-14", true]);
    const di = fgDerSchicht(fahrgemeinschaften.fahrgemeinschaften, { maId: "ma-13", name: PALETTE_ICH, datum: "2026-11-10", baustelle: mo.baustelle });
    expect([di.fg.fahrer.name, di.zugesagt]).toEqual(["MA-14", false]);
  });
  it("Plan senden (state:wa) für KW 40–47, KW 46 dabei", () => {
    const { week } = planPalette(undefined, MO_10);
    const { wa } = waPalette();
    expect(Object.keys(wa)).toHaveLength(8);
    expect(wa[wKey(week.tag, PALETTE_ICH)]).toBeTruthy();
  });
  it("heute-frei (So. 08.11.) : tout confirmé, Fahrt du lundi zugesagt, pas encore de Fahrt le mardi", () => {
    const { week, conf2, fahrgemeinschaften } = planPalette(undefined, SO_08);
    const sch = conf2[wKey(week.tag, PALETTE_ICH)].schichten;
    const meine = weekEinsaetze(week).filter((e) => e.name === PALETTE_ICH);
    expect(Object.keys(sch).length).toBe(meine.length);
    expect(Object.values(sch).every((s) => s.st === "bestaetigt")).toBe(true);
    const ids = fahrgemeinschaften.fahrgemeinschaften.map((f) => f.id);
    expect(ids).toEqual(["palette-fg-mi", "palette-fg-bs014-0"]);
    expect(Object.keys(fahrgemeinschaften.fahrgemeinschaften[1].empfangen)).toEqual(["ma-13"]);
    expect(planPalette(undefined, MO_10).fahrgemeinschaften.fahrgemeinschaften.map((f) => f.id)).toContain("palette-fg-bs014-1");
  });
});
