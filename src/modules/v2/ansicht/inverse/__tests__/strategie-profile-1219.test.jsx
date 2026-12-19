// ============================================================
//  C2-RELECTURE-ECRANS (lot F30, 19.12.2026) — concept 8.5, clé concept:v2_inverse_1219 : qui voit « Strategie ».
//  Bug : istGeschaeftsfuehrung lisait seulement le profil actif (`drole`), alors que Pilot (meineProfile) et Nutzen
//  (darfNutzenSehen) lisent l'union `droles`. Un compte avec chefin dans droles et un autre profil actif voyait Pilot et
//  Nutzen, pas Strategie. Correctif : l'union, comme eux. Garde : AUCUN droit de plus — sur les 16 profils, seuls et
//  par paires, Strategie = Nutzen = Pilot.
// ============================================================
import { describe, it, expect } from "vitest";
import { istGeschaeftsfuehrung } from "../schalter.js";
import { darfNutzenSehen } from "../../nutzen/schalter.js";
import { meineProfile } from "../../../../../lib/fixProfileSicht1216.js";
import { PILOT_SICHT } from "../../pilot/V2Pilot.jsx";
import { PROFILE } from "../../../pilot/plan.js";

const SECHZEHN = [...PROFILE, "mitarbeiter"];
const pilot = (a) => meineProfile(a).some((p) => PILOT_SICHT.includes(p));

describe("concept 8.5 — Strategie suit l'union des profils du compte, comme Pilot et Nutzen", () => {
  it("droles contient chefin, profil actif einsatzleiter : Strategie visible (comme Pilot et Nutzen)", () => {
    const a = { drole: "einsatzleiter", droles: ["einsatzleiter", "chefin"] };
    expect(pilot(a)).toBe(true);
    expect(darfNutzenSehen(a)).toBe(true);
    expect(istGeschaeftsfuehrung(a)).toBe(true);
  });
  it("16 profils seuls : exactement chefin et master", () => {
    expect(SECHZEHN).toHaveLength(16);
    for (const p of SECHZEHN) {
      const erwartet = p === "chefin" || p === "master";
      expect(istGeschaeftsfuehrung(p), p).toBe(erwartet);
      expect(istGeschaeftsfuehrung({ drole: p }), p).toBe(erwartet);
      expect(istGeschaeftsfuehrung({ drole: p, droles: [p] }), p).toBe(erwartet);
    }
  });
  it("16 × 16 paires (profil actif, autre profil du compte) : Strategie = Nutzen = Pilot, jamais plus large", () => {
    for (const x of SECHZEHN) for (const y of SECHZEHN) {
      const a = { drole: x, droles: [x, y] };
      expect(istGeschaeftsfuehrung(a), `${x}+${y}`).toBe(darfNutzenSehen(a));
      expect(istGeschaeftsfuehrung(a), `${x}+${y}`).toBe(pilot(a));
    }
  });
  it("aucun acteur, valeur vide : rien", () => {
    for (const a of [null, "", {}, { droles: [] }, { drole: null }]) expect(istGeschaeftsfuehrung(a)).toBe(false);
  });
});
