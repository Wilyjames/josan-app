// lv-lose L3 (09.11.2026) — la tuile « LV & Nachträge » du GF-Cockpit.
// Sans Lose : pas de tuile (cockpit d'avant identique). Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lvCockpitStand } from "../lvCockpit.js";
import { abteilungsKacheln } from "../../koordination/logic.js";

const los = (nr, ist) => ({ id: "los_" + nr, projektNr: nr, titel: nr, zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  positionen: [{ nr: "1", kurztext: "[h] x", preis: 10, mengeLV: 100 }], abrufe: [{ rechnungNr: "R-" + nr, mengen: { 1: ist } }], rechnungsSchluessel: [] });
const welt = (a, b) => ({
  projekte: [{ id: "p", titel: "Muster", lose: [los("M-1", a), los("M-2", b)] }, { id: "q", titel: "ohne LV" }],
  reg: [{ nr: "R-M-1", anr: "M-1", netto: a * 10, von: "2027-01-01" }, { nr: "R-M-2", anr: "M-2", netto: b * 10, von: "2027-01-01" }],
  zuordnung: { a: { nr: "R-M-1", bestaetigt: true }, b: { nr: "R-M-2", bestaetigt: true } },
});

describe("lv-lose · cockpit", () => {
  it("aucun Los nulle part : null, et la liste des tuiles ne change pas", () => {
    expect(lvCockpitStand({ projekte: [{ id: "q" }], reg: [], zuordnung: {} })).toBe(null);
    expect(lvCockpitStand(undefined)).toBe(null);
    const vorher = abteilungsKacheln({}).map((k) => k.rolle);
    expect(abteilungsKacheln({ lvLose: null }).map((k) => k.rolle)).toEqual(vorher);
    expect(vorher).not.toContain("projektmanager");
  });
  it("un Los à 25 % de reste : tuile orange, ouvre « projekte », nomme le Los le plus juste", () => {
    const s = lvCockpitStand(welt(75, 10));
    expect(s).toMatchObject({ projekte: 1, lose: 2, alarmLose: 1, alarmPositionen: 1, ueber: 0, knappster: { los: "M-1" } });
    const k = abteilungsKacheln({ lvLose: s }).find((x) => x.rolle === "projektmanager");
    expect(k).toMatchObject({ titel: "LV & Nachträge", haupt: "1 Los im Alarm", farbe: "orange", view: "projekte" });
    expect(k.metriken.find((m) => m.label === "knappstes Los M-1")).toMatchObject({ wert: "25 % Rest", alarm: true });
  });
  it("un Los dépassé : tuile rouge ; tout dans le cadre : verte", () => {
    expect(abteilungsKacheln({ lvLose: lvCockpitStand(welt(120, 10)) }).find((x) => x.rolle === "projektmanager").farbe).toBe("rot");
    expect(abteilungsKacheln({ lvLose: lvCockpitStand(welt(10, 10)) }).find((x) => x.rolle === "projektmanager").farbe).toBe("gruen");
  });
  it("GfCockpit lit la source et la passe aux tuiles (lignes existantes)", () => {
    const src = readFileSync(new URL("../../koordination/components/GfCockpit.jsx", import.meta.url), "utf8").split("\n");
    expect(src[180]).toContain("const lvQ = useQuery({ queryKey: LV_COCKPIT_QK, queryFn: lvCockpitLesen });");
    expect(src[293]).toBe("    const kacheln = abteilungsKacheln({ lvLose: lvCockpitStand(lvQ.data),");
    expect(src[360]).toContain("lvQ.data");
  });
});
