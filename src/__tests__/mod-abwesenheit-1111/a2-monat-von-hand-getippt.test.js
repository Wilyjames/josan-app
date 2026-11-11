// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « abwesenheit » — banc de COMPORTEMENT.
//  A2 · le champ « Monat » est un `<input type="month">` : Firefox et Safari de
//  bureau le rendent en champ TEXTE. « 11.2026 » n'était pas un mois : grille vide,
//  titre « Monatsübersicht 26.11.2 », filtre « nur aktuelle » éteint sans mois choisi.
// ============================================================
import { describe, it, expect } from "vitest";
import { abwesenheitsListe, monatsRaster, abwesenheitenFiltern, monatNormalisiert } from "../../modules/abwesenheit/logic.js";

describe("A2 · le mois saisi à la main (champ texte de Firefox / Safari de bureau)", () => {
  it("« YYYY-MM » reste ce qu'il est", () => {
    expect(monatNormalisiert("2026-11")).toBe("2026-11");
    expect(monatNormalisiert(" 2026-02 ")).toBe("2026-02");
  });
  it("la forme allemande est comprise : 11.2026, 11/2026, 3.2026, 2026-3", () => {
    expect(monatNormalisiert("11.2026")).toBe("2026-11");
    expect(monatNormalisiert("11/2026")).toBe("2026-11");
    expect(monatNormalisiert("3.2026")).toBe("2026-03");
    expect(monatNormalisiert("2026-3")).toBe("2026-03");
  });
  it("une saisie en cours ou fausse n'est PAS un mois : aucun filtre", () => {
    for (const roh of ["", null, undefined, "1", "11.", "11.20", "13.2026", "0.2026", "2026-13", "2026-00", "November", "11.2026x"])
      expect(monatNormalisiert(roh), String(roh)).toBe("");
  });
  it("le mois normalisé filtre et remplit la grille comme le mois natif", () => {
    const l = abwesenheitsListe({ heute: "2026-11-10", antraege: [
      { id: "u1", typ: "urlaub", status: "genehmigt", name: "Berta Banc", von: "2026-11-09", bis: "2026-11-10" },
      { id: "u2", typ: "urlaub", status: "genehmigt", name: "Carl Banc", von: "2026-08-03", bis: "2026-08-04" }] });
    const monat = monatNormalisiert("11.2026");
    expect(abwesenheitenFiltern(l, { monat }).urlaub.map((z) => z.antragId)).toEqual(["u1"]);
    const r = monatsRaster(l, monat);
    expect(r.tage).toHaveLength(30);
    expect(r.zeilen.map((z) => z.name)).toEqual(["Berta Banc"]);
  });
});
