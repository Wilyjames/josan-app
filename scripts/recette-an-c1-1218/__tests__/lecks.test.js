// RECETTE-AN · COMPTE 1 — les détecteurs de fuites (lecks.mjs), purs. Données ERFUNDEN.
import { describe, it, expect } from "vitest";
import { lecksZaehlen, neueStellen, WOHNORT_ZEUGE } from "../lecks.mjs";

const MA = [{ id: "ma-a", name: "Alma Erfunden" }, { id: "ma-b", name: "Bert Erfunden" }];
const lauf = (drole, basis, an) => lecksZaehlen({ drole, basis, an, maNamen: MA, maSelbst: MA[0] }).map((l) => l.art);

describe("lecksZaehlen", () => {
  it("rien de neu → aucune fuite (la partie V1 identique ne compte pas)", () => {
    const t = "Alma Erfunden · Karlsruhe · Urlaub · 12,50 € Lohn";
    for (const d of ["mitarbeiter", "master", "chefin"]) expect(lauf(d, t, t)).toEqual([]);
  });
  it("MA : un nom étranger, son propre nom, une Kennung, une ville en plus → fuite", () => {
    expect(lauf("mitarbeiter", "", "Bert Erfunden")).toEqual(["Name"]);
    expect(lauf("mitarbeiter", "", "Alma Erfunden")).toEqual(["Name"]);
    expect(lauf("mitarbeiter", "", "ma-b")).toEqual(["Name"]);
    expect(lauf("mitarbeiter", "", "in Mannheim")).toEqual(["Stadt"]);
    expect(lauf("mitarbeiter", "", "Du · abwesend")).toEqual([]);
  });
  it("BUERO : le nom est permis, la Kennung à la place du nom ne l'est pas ; la ville est permise", () => {
    expect(lauf("master", "", "Bert Erfunden · Mannheim")).toEqual([]);
    expect(lauf("master", "", "ma-b")).toEqual(["Name"]);
  });
  it("le témoin du lieu de vie : fuite pour tout profil, même déjà présent sur la base", () => {
    expect(lauf("chefin", WOHNORT_ZEUGE, WOHNORT_ZEUGE)).toEqual(["Wohnort"]);
  });
  it("paie : un montant près d'un mot de paie ; un mot sans montant n'en est pas un", () => {
    expect(lauf("chefin", "", "Stundenlohn 18,00 €")).toEqual(["Lohn"]);
    expect(lauf("chefin", "", "20,50 € Brutto")).toEqual(["Lohn"]);
    expect(lauf("chefin", "", "kein Lohn im Zwilling · Lohn immer Stufe 1")).toEqual([]);
  });
  it("absence : le motif est une fuite, « abwesend » non", () => {
    expect(lauf("master", "", "abwesend")).toEqual([]);
    expect(lauf("master", "", "Krankheit")).toEqual(["Abwesenheit"]);
    expect(lauf("master", "", "im Urlaub")).toEqual(["Abwesenheit"]);
  });
  it("montant : interdit hors GELD_PROFILE, permis à chefin/statistiker/projektmanager", () => {
    expect(lauf("master", "", "Kosten 1.200,00 €")).toEqual(["Betrag"]);
    for (const d of ["chefin", "statistiker", "projektmanager"]) expect(lauf(d, "", "Kosten 1.200,00 €")).toEqual([]);
  });
  it("neueStellen rend le contexte des seules occurrences nouvelles", () => {
    const n = neueStellen("a Urlaub b", "a Urlaub b · c Urlaub d", /Urlaub/g);
    expect(n.some((c) => c.includes("c Urlaub d"))).toBe(true);
    expect(neueStellen("gleich Urlaub gleich", "gleich Urlaub gleich", /Urlaub/g)).toEqual([]);
  });
});
