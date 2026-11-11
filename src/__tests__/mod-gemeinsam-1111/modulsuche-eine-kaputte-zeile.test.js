// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G5 — UNE LIGNE QUI CASSE NE BLANCHIT PAS L'ÉCRAN.
//  `modulSuchen` tourne PENDANT le rendu de <ModulSuche> (useMemo). `lesen()` et `felder()`
//  d'une source étaient gardés (« une source qui casse ne casse pas les autres », banc
//  modul-suche ②) ; `zeile()` et `schluessel()` ne l'étaient pas : un seul objet ancien sans
//  le champ que `zeile` lit (o.fahrer.name sur une fiche sans fahrer) levait une exception
//  au rendu — toute la tête du module tombait à la deuxième lettre tapée.
//  Voulu : la ligne fautive est écartée, les autres lignes et les autres sources répondent.
// ============================================================
import { describe, it, expect } from "vitest";
import { modulSuchen } from "../../modules/gemeinsam/modulSuche.js";

const FAHRZEUGE = [
  { id: "f1", kz: "GG-JS 214", fahrer: { name: "Bertil Bornemann" } },
  { id: "f2", kz: "GG-JS 215" },                                   // fiche ancienne : pas de fahrer
  { id: "f3", kz: "GG-JS 216", fahrer: { name: "Carla Christ" } },
];
const quelleFahrzeuge = {
  id: "fz", titel: "Fahrzeuge", lesen: () => FAHRZEUGE, felder: (o) => [o.kz],
  zeile: (o) => ({ titel: o.kz, art: "Fahrzeug", bezug: o.fahrer.name }),   // casse sur f2
  schluessel: (o) => o.id,
};
const quelleFahrer = { id: "ma", titel: "Fahrer", lesen: () => [{ id: "m1", name: "Gg Jsander" }], felder: (o) => [o.name], zeile: (o) => ({ titel: o.name }), schluessel: (o) => o.id };

describe("modulSuchen · une ligne qui casse", () => {
  it("`zeile` lève sur un objet : pas d'exception, les deux autres lignes et l'autre source répondent", () => {
    let g;
    expect(() => { g = modulSuchen([quelleFahrzeuge, quelleFahrer], "gg js"); }).not.toThrow();
    expect(g.map((x) => x.id)).toEqual(["fz", "ma"]);
    expect(g[0].treffer.map((t) => t.schluessel)).toEqual(["f1", "f3"]);
    expect(g[0].gesamt).toBe(2);                                    // le compte dit ce qui s'ouvre
    expect(g[1].treffer.map((t) => t.titel)).toEqual(["Gg Jsander"]);
  });
  it("`schluessel` lève : pareil ; et si TOUTES les lignes cassent, la catégorie disparaît", () => {
    const q = { ...quelleFahrzeuge, zeile: (o) => ({ titel: o.kz }), schluessel: (o) => o.fahrer.name };
    const g = modulSuchen([q, quelleFahrer], "gg js");
    expect(g[0].treffer.map((t) => t.titel)).toEqual(["GG-JS 214", "GG-JS 216"]);
    const tout = { ...quelleFahrzeuge, zeile: () => { throw new Error("kaputt"); } };
    expect(modulSuchen([tout, quelleFahrer], "gg js").map((x) => x.id)).toEqual(["ma"]);
  });
  it("témoin : sans faute, rien ne change (ordre, borne par groupe, compte entier)", () => {
    const q = { ...quelleFahrzeuge, zeile: (o) => ({ titel: o.kz, art: "Fahrzeug", bezug: (o.fahrer || {}).name }) };
    const g = modulSuchen([q], "gg js", { jeGruppe: 2 });
    expect(g[0].gesamt).toBe(3);
    expect(g[0].treffer.map((t) => [t.schluessel, t.titel, t.art, t.bezug])).toEqual([["f1", "GG-JS 214", "Fahrzeug", "Bertil Bornemann"], ["f2", "GG-JS 215", "Fahrzeug", ""]]);
  });
});
