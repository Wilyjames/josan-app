// SMART-2, 26.12.2026 : die erste Liste rechnet mit denselben Nachweisen wie « Bester Plan » und die Stadt.
import { beforeEach, describe, expect, it, vi } from "vitest";
const N = vi.hoisted(() => ({ gerufen: [], ab: null }));
vi.mock("../../../einsatzsteuerung/besterPlan/nachweise1226.js", () => ({ nachweiseFuerPlan: async (stand, o) => { N.gerufen.push(o); return N.ab ? N.ab(stand) : stand; } }));
import { wocheRechnen } from "../woche.js";

const m = { EI: { eingangAusApp: (o) => o }, OZ: { wocheHolen: (EIN) => ({ gelesen: true, EIN }) } };
beforeEach(() => { N.gerufen = []; N.ab = null; });
describe("wocheRechnen", () => {
  it("der Rechner bekommt den Stand mit den Nachweisen, zur Uhr der Lesung", async () => {
    N.ab = (s) => ({ ...s, nachweise: { urteile: null, ungeprueft: ["Medizinische Nachweise"] } });
    const WO = await wocheRechnen(m, { weeks: [{ tag: "w" }] }, 1766466000000);
    expect(WO.EIN.stand.nachweise.ungeprueft).toEqual(["Medizinische Nachweise"]); expect(WO.EIN.jetzt).toBe(1766466000000); expect(N.gerufen).toEqual([{ jetzt: 1766466000000 }]);
  });
  it("Schlüssel aus (derselbe Stand kommt zurück) : nichts ist dazugekommen", async () => { expect((await wocheRechnen(m, { weeks: [{ tag: "w" }] }, 1766466000000)).EIN.stand.nachweise).toBe(undefined); });
});
