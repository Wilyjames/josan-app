// S6-PLANEN lot 6 — la charge du mois et les variantes gardées.
import { describe, it, expect } from "vitest";
import { namensSchluessel } from "../../../../lib/format.js";
import { planWelt } from "./_welt.js";
import { monatsLast, varianteMerken, gemerkteVarianten, varianteVergessen, planAbdruck } from "../vergleich.js";
const W = planWelt(), mm = Object.fromEntries([["Malik Beispiel", 6000], ["Paula Muster", 9000], ["Gerda Beispiel", 3000]].map(([n, m]) => [namensSchluessel(n), m]));
describe("comparer", () => {
  it("le mois, avant et avec le brouillon ; sans carte : null, jamais zéro", () => {
    expect(monatsLast({ week: W.week, monatsMinuten: {} })).toBeNull(); expect(monatsLast({ week: W.week })).toBeNull();
    const l = monatsLast({ week: W.week, monatsMinuten: mm, vorschlag: { gemessen: true, zeilen: [{ vorschlag: "Gerda Beispiel", uhrzeit: "08:00-16:00" }] } });
    expect(l.monate).toEqual(["2026-12"]); expect(l.vorher).toMatchObject({ max: { name: "Paula Muster" }, min: { name: "Gerda Beispiel" }, spanne: 6000 }); expect(l.nachher.spanne).toBeLessThan(6000);
  });
  it("une semaine à cheval nomme ses deux mois", () => expect(monatsLast({ week: { ...W.week, monday: new Date(2026, 11, 28) }, monatsMinuten: mm }).monate).toEqual(["2026-12", "2027-01"]));
  it("gardées par semaine, quatre au plus ; un plan changé se voit", () => {
    const x = { strategie: "guenstig", zahlen: { besetzt: 1 }, vorschlag: {} }; for (let i = 0; i < 6; i += 1) varianteMerken(W.week, x, i);
    expect(gemerkteVarianten(W.week.tag)).toHaveLength(4); expect(gemerkteVarianten("KW01-2027")).toEqual([]);
    const k = structuredClone(W.week), g = gemerkteVarianten(W.week.tag)[0]; expect(planAbdruck(k)).toBe(g.abdruck); k.blocks[0].pers[0].perDay[1].gemeldet = "Adel Muster"; expect(planAbdruck(k)).not.toBe(g.abdruck);
    expect(varianteVergessen(W.week.tag, g.id)).toHaveLength(3);
  });
});
