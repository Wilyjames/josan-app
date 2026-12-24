// N6 · 24.12.2026 — der geplante Weg einer offenen Anfrage wird gemessen. Alles erfunden, keine Karte wird gefragt.
import { describe, expect, it, vi } from "vitest";
import { fehlendeWege, wegeMessen } from "../wegeFehlen1224.js";
import { distanzSchluessel, geoTakt, MATRIX_ART } from "../../einsatzsteuerung/logic.js";
import { fahrtDerAnfrage, kraftstoffBefund, ohnePlanGrund } from "../../zwillingRegler/verhalten/kraftstoffZwilling.js";
const f = (id, x = {}) => ({ schichtId: id, von: "Dorf 1", nach: "Bau 1", km: null, eur: null, grund: "nicht berechnet", ...x });
const W = [{ zeilen: [{ fahrten: [f("s1"), f("s2"), f("s3", { grund: "Adresse fehlt", von: "" }), f("s4", { km: 20, eur: 5, grund: "" })] }] }];
const A = (id, s, x = {}) => ({ id, schichtId: s, status: "eingereicht", betrag: 10, ...x });
describe("fehlende Wege", () => {
  it("nur offene Anfragen mit zwei Adressen, jede Strecke einmal", () => {
    expect(fehlendeWege([A("a", "s1"), A("b", "s2"), A("c", "s3"), A("d", "s4"), A("e", "s1", { status: "angenommen" })], W)).toEqual([{ von: "Dorf 1", nach: "Bau 1" }]);
    expect(fehlendeWege([A("e", "s1", { status: "angenommen" })], W)).toEqual([]); expect(fehlendeWege(null, null)).toEqual([]);
  });
  const T = (holen) => ({ art: MATRIX_ART.MA_BAU, schluessel: distanzSchluessel, takt: geoTakt, holen, warten: async () => {} });
  it("gemessen : das Paar mit seiner Quelle ; Karte stumm : nichts, auch kein « unbekannt »", async () => {
    const p = await wegeMessen([{ von: "Dorf 1", nach: "Bau 1" }], { T: T(async () => ({ km: 42.5, quelle: "osrm" })) });
    expect(p).toHaveLength(1); expect(p[0].eintrag.km).toBe(42.5);
    expect(await wegeMessen([{ von: "Dorf 1", nach: "Bau 1" }], { T: T(async () => ({ fehler: "netz" })) })).toEqual([]);
    const holen = vi.fn(async () => ({ km: 1 })); await wegeMessen([{ von: "a", nach: "b" }], { T: T(holen), weiter: () => false }); expect(holen).not.toHaveBeenCalled();
  });
  it("ohne Schicht : die Fahrt derselben Person am selben Tag ; bei zweien entscheidet die Baustelle, sonst keine", () => {
    const F = [{ schichtId: "p", maId: "m1", datumIso: "2026-12-23", baustelle: "A", km: 20, eur: 5 }, { schichtId: "q", maId: "m2", datumIso: "2026-12-23", baustelle: "A" }, { schichtId: "r", maId: "m2", datumIso: "2026-12-23", baustelle: "B" }];
    const a = { maId: "m1", createdAt: "2026-12-23T10:00:00Z" };
    expect(fahrtDerAnfrage(a, F).schichtId).toBe("p"); expect(fahrtDerAnfrage({ ...a, maId: "m2" }, F)).toBe(null); expect(fahrtDerAnfrage({ ...a, maId: "m2", baustellen: ["B"] }, F).schichtId).toBe("r");
    expect(fahrtDerAnfrage({ ...a, besonderheit: "umweg" }, F)).toBe(null); expect(fahrtDerAnfrage({ ...a, createdAt: "2026-12-22T10:00:00Z" }, F)).toBe(null);
  });
  it("der Grund steht da, nicht « nicht gemessen »", () => {
    const fahrten = W[0].zeilen[0].fahrten;
    expect([A("a", "s1"), A("c", "s3"), A("x", ""), A("y", "s9"), A("z", "s1", { betrag: null })].map((a) => ohnePlanGrund(a, fahrten))).toEqual(["Weg noch nicht gemessen", "Adresse fehlt", "an dem Tag keine Fahrt im Plan", "Schicht ohne geplante Fahrt", "Betrag fehlt in der Anfrage"]);
    expect(JSON.stringify(kraftstoffBefund({ anfragen: [A("c", "s3")], wochen: W }))).not.toMatch(/undefined|NaN/);
  });
});
