// Contre-épreuve ZF-01 sur coord/zf01 : la règle « écart > 12 h = ±1 jour » face à
// une Schicht DÉPLACÉE le même jour (plan lundi 07:00–15:00, réellement fait
// lundi 19:30–23:30 — la voie n'a été libérée que le soir). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, istEinsatz, ZUSCHLAG_DEF, netMinutes } from "../../lib/lohn.js";
const sd = { zuschlaege: ZUSCHLAG_DEF };
const h = (z, n) => { const p = z.list.find((x) => x.name === n); return p ? (p.h ?? p.stunden) : 0; };
describe("ZF-01 contre-épreuve · Schicht déplacée le même jour", () => {
  it("lundi 09.11 plan 07:00–15:00, Ist 19:30–23:30 : aucune minute de dimanche", () => {
    const plan = { von: "07:00", bis: "15:00", net: 450 };
    const { e } = istEinsatz(plan, { st: "ok", von: "19:30", bis: "23:30" }, "2026-11-09");
    const z = zuschlaegeFuer(sd, e, "2026-11-09", 20);
    expect(h(z, "Sonntagszuschlag")).toBe(0);
  });
  it("vendredi 25.12 (férié) plan 06:00–14:00, Ist 18:30–23:00 : le férié est payé", () => {
    const plan = { von: "06:00", bis: "14:00", net: 450 };
    const { e } = istEinsatz(plan, { st: "ok", von: "18:30", bis: "23:00" }, "2026-12-25");
    const z = zuschlaegeFuer(sd, e, "2026-12-25", 20);
    expect(h(z, "Feiertagszuschlag")).toBeGreaterThan(3.5);
  });
});
