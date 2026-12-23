// ============================================================
//  12.08 · DÉFAUT n°88 — LE CSV SORTAIT DES NOMBRES QU'EXCEL NE SAVAIT PAS
//  LIRE.
//
//  Contenu mesuré en production (bouton CSV, vue Jahr 2026) :
//
//      Baustelle;Kunde;Erloes;…;Kosten;Gewinn;Marge%
//      FINALTEST-BAU-001;;900;0;0;120;0.42;3348.28;3468.7;-2568.7;-285.4
//
//  Décimales au POINT dans un fichier séparé par `;`, ouvert dans un Excel
//  allemand : « 3348.28 » n'y est pas un nombre, c'est du texte. Une colonne
//  de comptabilité qui ne s'additionne pas. Pas de BOM non plus — Saarbrücken
//  serait sorti cassé — alors que `datev.js` en met un depuis toujours : le
//  même module exportait deux formats.
//
//  Et la ligne **Summe**, lisible à l'écran, manquait au fichier : impossible
//  de vérifier l'export contre ce qu'on venait de lire.
// ============================================================
import { describe, it, expect } from "vitest";
import { csvFeld, rentabilitaetCsv } from "../logic.js";

const res = {
  ankerKey: "2026",
  zeilen: [
    { baustelle: "FINALTEST-BAU-001", kunde: "", erloes: 900, lohn: 0, kraftstoff: 0,
      material: 120, sonstige: 0.42, pauschalUmlage: 3348.28, kosten: 3468.7,
      gewinn: -2568.7, marge: -285.4 },
    { baustelle: "FINALTEST-BAU-005", kunde: "InfraGo", erloes: 0, lohn: 0, kraftstoff: 0,
      material: 0, sonstige: 0, pauschalUmlage: 0, kosten: 0, gewinn: 0, marge: null },
  ],
  summe: { erloes: 900, lohn: 0, kraftstoff: 0, material: 120, sonstige: 0.42,
    pauschalUmlage: 3348.28, kosten: 3468.7, gewinn: -2568.7, marge: -285.4 },
};

const lignes = (r = res) => rentabilitaetCsv(r).trim().split("\r\n");

describe("n°88 · le CSV s'ouvre et s'additionne", () => {
  it("① les décimales sont des VIRGULES — sinon Excel lit du texte", () => {
    const l = lignes()[1];
    expect(l).toContain("3348,28");
    expect(l, "le point décimal ne doit plus apparaître").not.toMatch(/\d\.\d/);
  });

  it("② deux décimales toujours — « 3468,7 » n'est pas un montant", () => {
    expect(lignes()[1]).toContain("3468,70");
  });

  it("③ un négatif reste négatif", () => {
    expect(lignes()[1]).toContain("-2568,70");
  });

  it("④ la ligne Summe est là — l'export se vérifie contre l'écran", () => {
    const l = lignes();
    expect(l[l.length - 1].startsWith("Summe;")).toBe(true);
    expect(l[l.length - 1]).toContain("3468,70");
  });

  it("⑤ une marge absente reste VIDE, elle ne devient pas 0", () => {
    const cols = lignes()[2].split(";");
    expect(cols[cols.length - 1]).toBe("");
  });

  it("⑥ un nom qui contient le séparateur est protégé — sinon les colonnes glissent", () => {
    const l = rentabilitaetCsv({ ...res, summe: null,
      zeilen: [{ ...res.zeilen[0], baustelle: "Berlin; Nord" }] }).trim().split("\r\n");
    expect(l[1].startsWith('"Berlin; Nord";')).toBe(true);
    expect(l[1].split(";").length, "les guillemets rendent le ; inoffensif pour le compte réel")
      .toBeGreaterThan(11);
  });

  it("⑦ un guillemet dans un nom se double, comme le veut le format", () => {
    expect(csvFeld('Bau "Nord"')).toBe('"Bau ""Nord"""');
  });

  it("⑧ l'en-tête garde ses douze colonnes (R3.4 S2 : + Unterkunft), dans l'ordre de l'écran", () => {
    expect(lignes()[0].split(";")).toEqual(["Baustelle", "Kunde", "Erloes", "Lohn",
      "Kraftstoff", "Material", "Unterkunft", "Sonstige", "Pauschal-Umlage", "Kosten", "Gewinn mit Plan", "Marge%"]);
  });

  it("⑨ chaque ligne porte autant de champs que l'en-tête", () => {
    const l = lignes();
    const n = l[0].split(";").length;
    for (const x of l.slice(1)) expect(x.split(";").length, x).toBe(n);
  });

  it("⑩ un résultat vide donne un fichier valide, pas une exception", () => {
    expect(() => rentabilitaetCsv({})).not.toThrow();
    expect(rentabilitaetCsv({}).trim()).toBe(lignes()[0]);
  });
});
