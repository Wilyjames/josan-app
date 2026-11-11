// AUDIT-1111 Lohn · L01 (MAJEURE) — src/lib/lnw.js:342-347 lnwStunden : NZ/FZ du Leistungsnachweis
// calculés avec un sd réduit à « zuschlaege » : les Stichtage des Stammdaten (pauseZuschlagAb,
// lnAbgleichAb) sont perdus. Le commentaire dit « NZ und FZ folgen genau der Einstellung der App ».
// ATTENDU : LN = paie pour la même Schicht. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { zuschlaegeFuer, ZUSCHLAG_DEF } from "../../../../lib/lohn.js";
import { lnwStunden } from "../../../../lib/lnw.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L01 .rouge · LN-Stunden folgen den Stammdaten", () => {
  it("pauseZuschlagAb « aus » : LN-NZ = Paie-NZ (20:00–04:00)", () => {
    const sd = { zuschlaege: ZUSCHLAG_DEF, pauseZuschlagAb: "aus" };
    const paie = zuschlaegeFuer(sd, { von: "20:00", bis: "04:00", net: 450 }, "2026-10-14", 1).list.find((x) => x.name === "Nachtzuschlag").h;
    expect(paie).toBe(5.625);
    expect(lnwStunden({ sd, datum: "2026-10-14", von: "20:00", bis: "04:00", netMin: 450 }).nz).toBe(paie);   // prod : 5.5
  });
  it("lnAbgleichAb « aus » : Fronleichnam 2027 sans FZ dans la paie → sans FZ au LN", () => {
    const sd = { zuschlaege: { ...ZUSCHLAG_DEF, feiertage: [] }, lnAbgleichAb: "aus" };
    expect(zuschlaegeFuer(sd, { von: "08:00", bis: "16:00", net: 450 }, "2027-05-27", 1).list.some((x) => x.name === "Feiertagszuschlag")).toBe(false);
    expect(lnwStunden({ sd, datum: "2027-05-27", von: "08:00", bis: "16:00", netMin: 450 }).fz).toBe(0);   // prod : 7.5
  });
});
