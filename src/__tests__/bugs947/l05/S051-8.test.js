//  S051-8 (LOW) — une prestation qui ne porte que son « bis » perdait son jour.
//
//  `tageZwischen` repliait sur `a && !b ? [a] : []` : une seule borne comptait
//  pour un jour SEULEMENT si c'etait la premiere. Une prestation dont on ne
//  connait que la fin rendait donc une liste vide, et la piece tombait dans le
//  groupe « sans date » alors qu'elle en portait une.
import { describe, it, expect } from "vitest";
import { gruppieren } from "../../../lib/dokument/leser.js";

const eintrag = (wurzel, leistung) => ({
  wurzel, geloescht: false, eingangAm: null, zeiger: [], leistung,
});
const gruppen = (e) => {
  const g = gruppieren([e], { nach: "tag" });
  return { ohneDatum: g.ohneDatum.map((x) => x.wurzel), schluessel: g.gruppen.map((x) => x.schluessel).sort() };
};

describe("S051-8 — une seule borne est un jour, laquelle que ce soit", () => {
  it("« bis » seul nomme son jour", () => {
    const r = gruppen(eintrag("p1", { von: null, bis: "2026-10-01", tage: null }));
    expect(r.ohneDatum).toEqual([]);
    expect(r.schluessel).toEqual(["2026-10-01"]);
  });

  it("« von » seul le nommait deja", () => {
    const r = gruppen(eintrag("p2", { von: "2026-10-01", bis: null, tage: null }));
    expect(r.ohneDatum).toEqual([]);
    expect(r.schluessel).toEqual(["2026-10-01"]);
  });

  it("les deux bornes deroulent toujours leurs jours", () => {
    const r = gruppen(eintrag("p3", { von: "2026-10-01", bis: "2026-10-03", tage: null }));
    expect(r.schluessel).toEqual(["2026-10-01", "2026-10-02", "2026-10-03"]);
  });

  it("aucune borne reste sans date, et c'est la verite", () => {
    const r = gruppen(eintrag("p4", { von: null, bis: null, tage: null }));
    expect(r.ohneDatum).toEqual(["p4"]);
  });
});
