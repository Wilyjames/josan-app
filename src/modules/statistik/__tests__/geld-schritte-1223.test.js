// perf:app_tempo_1223 — buildGeld en étapes : le même résultat, dans la place que les écrans lisent.
import { beforeEach, describe, expect, it } from "vitest";
import { _merkVergessen } from "../../../lib/merkPlaetze1223.js";
import { demoData } from "../../../lib/demoData.js";
import { buildGeld, buildGeldSchritte, normFin } from "../../../lib/geld.js";
import { geldPlatz, geldSchritte } from "../geldGeteilt1223.js";

const d = demoData(), S = d.demoStates || {}, data = { weeks: d.weeks, stammdaten: d.stammdaten }, fin = normFin(S.finanzen || null), fuelwk = S.fuelwk || {}, rechnreg = S.rechnreg || { rows: [] }, ist = S.ist || {};
const text = (x) => JSON.stringify(x, (_k, v) => (v instanceof Map ? ["Map", ...v] : v instanceof Set ? ["Set", ...v] : typeof v === "function" ? "fn" : v));
beforeEach(() => _merkVergessen());
describe("geld en étapes", () => {
  it("d'un bloc = en étapes = la place partagée, avec et sans porte de la paie", () => {
    for (const lohnZaehlt of [null, (e) => e.tag !== 2]) {
      const e = [data, fin, fuelwk, rechnreg, ist, null, lohnZaehlt, undefined], opts = { fuelwk, rechnreg, ist, befund: null, lohnZaehlt, schichtRechnung: null };
      const alt = buildGeld(data, fin, opts), g = buildGeldSchritte(data, fin, opts); let n = 0, r = g.next(); while (!r.done) { n += 1; r = g.next(); }
      expect(alt.all.length).toBeGreaterThan(20); expect(Object.values(alt.lohnBy).reduce((a, b) => a + b, 0)).toBeGreaterThan(0); expect(alt.lohnNicht.size > 0).toBe(!!lohnZaehlt);
      expect(n).toBeGreaterThanOrEqual(4); expect(text(r.value)).toBe(text(alt));
      const s = geldSchritte(e); let x = s.next(); while (!x.done) x = s.next();
      expect(geldPlatz(e, () => { throw new Error("pas préparé"); })).toBe(x.value); expect(text(x.value.lohnBy)).toBe(text(alt.lohnBy));
    }
  });
});
