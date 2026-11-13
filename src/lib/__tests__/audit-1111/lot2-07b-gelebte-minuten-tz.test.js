// AUDIT-1111 Lohn · lot 2 ⑦ (suite) — `lib/lohn.js#gelebteMinuten` posait les minutes vécues sur l'heure murale de la
// MACHINE : sous TZ=UTC la nuit du 24./25.10.2026 donnait NZ 8 h / SZ 6 h au lieu de 8,5 h / 6,5 h. Même interrupteur que ⑦
// (`lohn:minuten_seit_basis_berlin`). EIN : UTC = Berlin ; AUS : sous Berlin la paie d'avant. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { gelebteMinuten, zuschlaegeFuer, ZUSCHLAG_DEF, netMinutes } from "../../lohn.js";
import { datesSchalterLeserSetzen, MINUTEN_BERLIN } from "../../dates.js";
const TZ0 = process.env.TZ;
afterAll(() => { process.env.TZ = TZ0; datesSchalterLeserSetzen(null); });
const z = (tag) => zuschlaegeFuer({ zuschlaege: ZUSCHLAG_DEF }, { von: "22:00", bis: "06:00", net: netMinutes("22:00", "06:00", tag) },
  new Date(`${tag}T10:00:00Z`), 20).list.map((x) => `${x.name}:${x.h}`);
describe("⑦ EIN · minutes vécues à l'heure de Berlin, quel que soit le fuseau", () => {
  beforeAll(() => datesSchalterLeserSetzen((k) => k === MINUTEN_BERLIN));
  // UTC (serveur, export, CI) et Berlin. Un fuseau À L'OUEST d'UTC n'est pas couvert (reste ouvert, voir le RAPPORT).
  for (const tz of ["UTC", "Europe/Berlin"]) {
    it(`TZ=${tz}`, () => {
      process.env.TZ = tz;
      const g = gelebteMinuten(new Date(Date.UTC(2026, 9, 24, 10)), 1320, 360, 480);
      expect([g.length, g[0].t, g[g.length - 1].t]).toEqual([540, 1320, 359]);   // 22:00 … 05:59, l'heure 02:00 vécue deux fois
      expect(g.filter((m) => m.t === 150).length).toBe(2);
      expect(z("2026-10-24")).toEqual(["Nachtzuschlag:8.5", "Sonntagszuschlag:6.5"]);
      expect(z("2026-10-14")).toEqual(["Nachtzuschlag:7.5"]);
      const m = gelebteMinuten(new Date(Date.UTC(2027, 2, 27, 10)), 1320, 360, 480);
      expect([m.length, m.some((x) => x.t === 150)]).toEqual([420, false]);   // fin mars : l'heure 02:00 n'existe pas
    });
  }
});
describe("⑦ AUS (livré éteint) · sous Europe/Berlin, la paie d'avant", () => {
  beforeAll(() => { datesSchalterLeserSetzen(null); process.env.TZ = "Europe/Berlin"; });
  it("même lecture", () => {
    const g = gelebteMinuten(new Date(Date.UTC(2026, 9, 24, 12)), 1320, 360, 480);
    expect([g.length, g[0].t, g[g.length - 1].t]).toEqual([540, 1320, 359]);
    expect(z("2026-10-24")).toEqual(["Nachtzuschlag:8.5", "Sonntagszuschlag:6.5"]);
    expect(z("2026-10-14")).toEqual(["Nachtzuschlag:7.5"]);
  });
});
