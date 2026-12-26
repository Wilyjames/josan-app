// « Bester Plan » zählt ab jetzt, wie die Stadt : eine Schicht, die vorbei ist, bleibt nicht « offen ». Welt ERFUNDEN.
import { describe, expect, it } from "vitest";
import { vorschlagen } from "../../../planspiel1215/host/plan1222/optimum/zwillingModell.js";
import { voll, kasten, DO, MO } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { berlinMinuten, stundenText } from "../../../v2/kern/zeit.js";
import { planKarte } from "../../../wilyPlattform1224/daten/smartPlan.js";
import { offenAbJetzt, planAbJetzt } from "../abJetzt1226.js";
import { besterPlanSicht } from "../sicht.js";

const s = (tag, offen) => ({ schichtId: `w|0|${tag}`, segment: { von: tag * 1440, bis: tag * 1440 + 480 }, minuten: 900, minutenOffen: offen, zustand: offen ? "offen" : "gedeckt" });
const lage = (l) => { const n = l.reduce((x, y) => x + y.minutenOffen, 0); return { minutenOffen: n, schichtenOffen: l.filter((x) => x.minutenOffen).length, stunden: { offen: stundenText(n) } }; };
const V = (vor, nach, jetzt = 3 * 1440) => ({ gelesen: true, gerechnetFuer: { jetzt }, woche: vor, lage: { vorher: lage(vor), danach: lage(vor) }, ueberblick: "alt", optionen: nach ? [{ titel: "1 Person springt ein", minutenGerettet: 900, minutenOffen: lage(nach).minutenOffen, stunden: { gerettet: "15 Std.", offen: lage(nach).stunden.offen }, lage: lage(nach), woche: nach, schritte: [], aktionen: [], handarbeit: [] }] : [], ohneOption: null });
const karte = (v) => planKarte({ V: v, stand: { weeks: [] } }, { jetzt: Date.UTC(2026, 11, 24) }), text = (v) => { const k = karte(v); return [k.zahl, k.einheit, k.satz, k.danach].join(" "); };

describe("offen heißt : ab jetzt", () => {
  it("der Plan löst alles, was noch kommt : Smart sagt nicht mehr « 15 Std. blieben offen »", () => {
    const v = V([s(1, 900), s(4, 900)], [s(1, 900), s(4, 0)]); expect(text(v)).toContain("15 Std. blieben offen."); const n = planAbJetzt(v);
    expect(text(n)).not.toMatch(/blieben offen/); expect(text(n)).toContain("Danach ist diese Woche keine Schicht mehr offen."); expect(n.optionen[0].minutenGerettet).toBe(900); expect(n.ueberblick).toBe("15 Std. sind ab jetzt offen. Der beste Weg rettet 15 Std., nichts bleibt offen."); expect(n.vorbeiOffen).toBe(900);
  });
  it("offen ist nur, was vorbei ist : kein « bleiben offen », kein Plan nötig", () => { const n = planAbJetzt(V([s(1, 900), s(4, 0)], null)); expect(besterPlanSicht(n)).toBe(null); expect(text(n)).toContain("Ab jetzt ist diese Woche jede Stunde besetzt."); });
  it("eine laufende Schicht zählt noch ; nichts vorbei : dasselbe Objekt ; nicht einzeln gelesen : nichts geändert", () => {
    expect(offenAbJetzt([s(3, 900)], 3 * 1440 + 60)).toEqual({ min: 900, vorbei: 0, schichten: 1 }); const v = V([s(4, 900)], null); expect(planAbJetzt(v)).toBe(v); const u = { ...v, woche: undefined }; expect(planAbJetzt(u)).toBe(u); expect(planAbJetzt(null)).toBe(null);
  });
  it("mit dem echten Rechner : dieselbe Summe wie seine Schichten ab jetzt", () => {
    const stand = voll({ blocks: [kasten("Nord", [[0, "06:00-14:00"], [4, "06:00-14:00"]], [["SIPO", ""], ["SAKRA", ""]])] });   // montags und freitags steht niemand drauf
    for (const [tag, uhr] of [[MO, "05:00"], [DO, "12:00"]]) { const jetzt = berlinMinuten(tag, uhr), v = vorschlagen({ stand, heute: tag, jetzt, wege: null, gruppen: null }), n = planAbJetzt(v); expect(v.gelesen).toBe(true); expect(n.lage.danach.minutenOffen).toBe(v.woche.filter((x) => x.segment.bis > jetzt).reduce((q, x) => q + x.minutenOffen, 0)); expect(v.lage.danach.minutenOffen).toBeGreaterThan(0); expect(n === v).toBe(tag === MO); }
  });
});
