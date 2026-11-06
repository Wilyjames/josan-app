// Contre-épreuve 2 (v2 « recouvrement ») : Ist sans recouvrement du plan, Abrechnung. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, istEinsatz, ZUSCHLAG_DEF } from "../../lib/lohn.js";
const sd = { zuschlaege: ZUSCHLAG_DEF };
const h = (z, n) => { const p = z.list.find((x) => x.name === n); return p ? (p.h ?? p.stunden) : 0; };
const lauf = (plan, ist, tag) => { const { e } = istEinsatz(plan, { st: "ok", ...ist }, tag); return zuschlaegeFuer(sd, e, tag, 20); };
describe("ZF-01 contre-épreuve 2", () => {
  it("sam. plan 22:00–01:00, Ist 02:00–05:00 (arrivé après la fin prévue) : dimanche", () => {
    expect(h(lauf({ von: "22:00", bis: "01:00", net: 180 }, { von: "02:00", bis: "05:00" }, "2026-11-07"), "Sonntagszuschlag")).toBeGreaterThan(2);
  });
  it("sam. plan 23:00–07:00, Ist 23:30–07:30 : SZ sur la part du dimanche", () => {
    expect(h(lauf({ von: "23:00", bis: "07:00", net: 450 }, { von: "23:30", bis: "07:30" }, "2026-11-07"), "Sonntagszuschlag")).toBeGreaterThan(6);
  });
  it("lun. plan 07:00–15:00, Ist 15:30–23:30 (décalé, sans recouvrement) : jamais dimanche", () => {
    expect(h(lauf({ von: "07:00", bis: "15:00", net: 450 }, { von: "15:30", bis: "23:30" }, "2026-11-09"), "Sonntagszuschlag")).toBe(0);
  });
  it("Abrechnung (minutes) + Ist après minuit : le SZ suit aussi", () => {
    const { e } = istEinsatz({ von: "23:00", bis: "07:00", net: 450 }, { von: "00:15", bis: "07:00", abrechnung: { minuten: 375 } }, "2026-11-07");
    expect(h(zuschlaegeFuer(sd, e, "2026-11-07", 20), "Sonntagszuschlag")).toBeGreaterThan(6);
  });
});
