// SONDE C.rel-lohn (07.11.2026) — à poser sous src/__tests__/rel-lohn-ouverts/ ; cas inventés, aucune donnée réelle.
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, datevZeilen } from "../../modules/lohn/logic.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import { LN_ZUSCHLAG_IDS } from "../../lib/lohn.js";
import { urlaubsAnspruchStandard } from "../../lib/vertrag.js";
import { sdMit, schicht, NAME } from "../../modules/lohn/__tests__/audit/_audit-welt.js";
const uez = (es, sd = sdMit(), monat = "2026-10") => { const r = sd.zuschlaege.regeln.find((x) => x.id === LN_ZUSCHLAG_IDS.uez);
  const lm = berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat }); const A = lm.rows[0]; const z = (A && A.zuschlaege[r.name]) || { h: 0, eur: 0 };
  const nw = nachweisMonat({ monat, name: NAME, sd, einsaetze: es }); const nwU = nw.lohnkosten.zuschlaege.uez || { stunden: 0, summe: 0 };
  const dv = datevZeilen(lm, sd).filter((x) => String(x.lohnart) === String(r.lohnart)).reduce((s, x) => s + (+x.betrag || 0), 0);
  return { h: z.h, eur: z.eur, nwH: nwU.stunden, nwEur: nwU.summe, dv }; };
describe("sondes C.rel-lohn", () => {
  it("S1 3+3+4 h le même jour → 2 h ÜZ = 10 € (paie = Nachweis = DATEV)", () => { const d = new Date(2026, 9, 14);
    const f = uez([schicht(d, "06:00", "09:00"), schicht(d, "10:00", "13:00"), schicht(d, "14:00", "18:00")]);
    expect(f.h).toBeCloseTo(2, 6); expect(f.eur).toBe(10); expect(f.nwEur).toBe(10); expect(f.dv).toBe(10); });
  it("S5 BLOQUANT m1 : Eintritt 15.02 + Austritt 14.06 = 4 Beschäftigungsmonate (§5 BUrlG) → 8 j", () => {
    expect(urlaubsAnspruchStandard({ id: "v", name: "P", vertrag: "vollzeit", eintritt: "2026-02-15", austritt: "2026-06-14" }, 2026)).toBe(8); });   // mesuré : 6
  it("S6 BLOQUANT m1 : sans Eintritt (« l'année est pleine »), Austritt 31.08 (2e semestre) → au moins 20 j", () => {
    expect(urlaubsAnspruchStandard({ id: "v", name: "P", vertrag: "vollzeit", austritt: "2026-08-31" }, 2026)).toBeGreaterThanOrEqual(20); });   // mesuré : 16
  it("S7 (tue le mutant N1) 1er Einsatz déjà > 8 h : 06–16 + 17–20 → ÜZ du jour = Σ − 8 h, une seule fois", () => { const d = new Date(2026, 9, 13);
    const f = uez([schicht(d, "06:00", "16:00"), schicht(d, "17:00", "20:00")]); const lm = berechneLohnMonat({ einsaetze: [schicht(d, "06:00", "16:00"), schicht(d, "17:00", "20:00")], sd: sdMit(), konfig: { nurBestaetigt: false }, monat: "2026-10" });
    const soll = (lm.rows[0].netMin - 480) / 60; expect(soll).toBeGreaterThan(3);
    expect(f.h).toBeCloseTo(soll, 6); expect(f.nwH).toBeCloseTo(soll, 2); expect(f.dv).toBe(Math.round(soll * 5 * 100) / 100); });
});
