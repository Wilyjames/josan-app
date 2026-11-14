// AUDIT-1111 Lohn · L01 (MAJEURE) — src/lib/lnw.js:342-347 lnwStunden : NZ/FZ du Leistungsnachweis
// calculés avec un sd réduit à « zuschlaege » : les Stichtage des Stammdaten (pauseZuschlagAb,
// lnAbgleichAb) sont perdus. Le commentaire dit « NZ und FZ folgen genau der Einstellung der App ».
// ATTENDU : LN = paie pour la même Schicht. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { zuschlaegeFuer, ZUSCHLAG_DEF, lohnSchalterLeserSetzen, LNW_ZUSCHLAEGE_WIE_PAIE } from "../../../../lib/lohn.js";
// D14 (train 39) : L01 monte ÉTEINT (clé lohn:lnw_zuschlaege_wie_paie) ; ce banc l'allume, le bloc AUS en bas garde le LN d'avant.
beforeAll(() => lohnSchalterLeserSetzen((k) => k === LNW_ZUSCHLAEGE_WIE_PAIE)); afterAll(() => lohnSchalterLeserSetzen(null));
import { lnwStunden } from "../../../../lib/lnw.js";
describe("L01 .rouge · LN-Stunden folgen den Stammdaten", () => {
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
describe("L01 · clé AUS (livrée éteinte) : le LN d'avant", () => {
  it("sans lecteur : pauseZuschlagAb « aus » ignoré au LN (5,5 h), comme avant", () => {
    lohnSchalterLeserSetzen(null);
    try { expect(lnwStunden({ sd: { zuschlaege: ZUSCHLAG_DEF, pauseZuschlagAb: "aus" }, datum: "2026-10-14", von: "20:00", bis: "04:00", netMin: 450 }).nz).toBe(5.5); }
    finally { lohnSchalterLeserSetzen((k) => k === LNW_ZUSCHLAEGE_WIE_PAIE); }
  });
});
