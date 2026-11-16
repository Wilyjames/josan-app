// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « abwesenheit » — banc de COMPORTEMENT.
//  A1 · une ligne sans `name` (donnée ancienne) faisait lever le tri de l'Übersicht
//  (`a.name.localeCompare` sur `undefined`) : écran blanc.
// ============================================================
import { describe, it, expect } from "vitest";
import { abwesenheitsListe, heuteAbwesend, monatsRaster, abwesenheitsNamen, abwesenheitenFiltern,
  abwesenheitenCsv } from "../../modules/abwesenheit/logic.js";

describe("A1 · une absence sans nom ne blanchit pas l'Übersicht", () => {
  const ANTRAEGE = [
    { id: "u1", typ: "urlaub", status: "genehmigt", von: "2026-11-09", bis: "2026-11-13" },                 // donnée ancienne : pas de `name`
    { id: "u2", typ: "urlaub", status: "genehmigt", name: "Berta Banc", von: "2026-11-09", bis: "2026-11-10" },
    { id: "k1", typ: "krank", status: "genehmigt", name: null, von: "2026-11-10", bis: "2026-11-10" },
    { id: "k2", typ: "krank", status: "genehmigt", von: "2026-11-10", bis: "2026-11-11" },
  ];
  const liste = () => abwesenheitsListe({ antraege: ANTRAEGE, heute: "2026-11-10" });

  it("la liste se trie sans lever, et garde ses quatre lignes", () => {
    const l = liste();
    expect(l.urlaub.map((z) => z.antragId).sort()).toEqual(["u1", "u2"]);
    expect(l.krank.map((z) => z.antragId).sort()).toEqual(["k1", "k2"]);
  });

  it("bandeau, grille du mois, noms, filtre et export ne lèvent pas non plus", () => {
    const l = liste();
    expect(() => heuteAbwesend(l)).not.toThrow();
    expect(() => monatsRaster(l, "2026-11")).not.toThrow();
    expect(abwesenheitsNamen(l)).toEqual(["Berta Banc"]);
    expect(abwesenheitenFiltern(l, { name: "Berta Banc" }).urlaub.map((z) => z.antragId)).toEqual(["u2"]);
    expect(abwesenheitenCsv(l).split("\n")).toHaveLength(5);
    // Berta est en congé aujourd'hui : elle reste nommée au bandeau.
    expect(heuteAbwesend(l).some((h) => h.name === "Berta Banc" && h.art === "Urlaub")).toBe(true);
  });
});
