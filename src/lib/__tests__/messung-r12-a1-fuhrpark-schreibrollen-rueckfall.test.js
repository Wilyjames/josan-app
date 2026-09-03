// 03.09.2026 (soir), MESUREUR (sonnet) — BANC EN MACHINE POUR LA PART R12|A1
// "am Schirm nachzuspielen" (K-1597). Ce que K-1597 avait JUGE SUR PIECES,
// en LISANT roles.js (jamais banche pour le bereich "fuhrpark" precisement —
// seul "plan" l'etait dans schreibrechte.test.js), est ici REPRODUIT par
// execution : les quatre formes de surcharge illisible retombent sur la
// liste STANDARD RESTRICTIVE FUHRPARK_SCHREIBT = ["master","chefin","fuhrpark"],
// jamais sur "tout le monde", et une surcharge valable reste EFFECTIVE (la
// porte n'est pas devenue sourde). Ne ferme PAS K-1597 : la part ecran
// (les trois roles a l'ecran) reste hors de portee de ce banc.
import { describe, it, expect } from "vitest";
import { schreibRollen, darfFuhrparkSchreiben, FUHRPARK_SCHREIBT } from "../roles.js";

describe("R12|A1 — fuhrpark : le rappel restrictif tient (mesure en machine)", () => {
  it("le standard nomme exactement master, chefin, fuhrpark", () => {
    expect(FUHRPARK_SCHREIBT).toEqual(["master", "chefin", "fuhrpark"]);
  });

  it("surcharge ABSENTE (overrides undefined) -> standard restrictif", () => {
    expect(schreibRollen("fuhrpark")).toEqual(FUHRPARK_SCHREIBT);
    expect(darfFuhrparkSchreiben("kraftstoff")).toBe(false);
    expect(darfFuhrparkSchreiben("einsatzleiter")).toBe(false);
    expect(darfFuhrparkSchreiben("fuhrpark")).toBe(true);
  });

  it("surcharge NON-TABLEAU (chaine) -> standard restrictif", () => {
    expect(schreibRollen("fuhrpark", { fuhrpark: "fuhrpark" })).toEqual(FUHRPARK_SCHREIBT);
  });

  it("surcharge VIDE ([]) -> standard restrictif, jamais 'personne'", () => {
    expect(schreibRollen("fuhrpark", { fuhrpark: [] })).toEqual(FUHRPARK_SCHREIBT);
  });

  it("surcharge faite UNIQUEMENT de profils inconnus -> standard restrictif", () => {
    expect(schreibRollen("fuhrpark", { fuhrpark: ["invente", "toString"] }))
      .toEqual(FUHRPARK_SCHREIBT);
  });

  it("contre-epreuve : une surcharge VALABLE reste effective (la garde ne rend pas sourd)", () => {
    const r = schreibRollen("fuhrpark", { fuhrpark: ["fuhrpark", "kraftstoff"] });
    expect(r).toContain("master");   // Administrator jamais retirable
    expect(r).toContain("kraftstoff");
    expect(darfFuhrparkSchreiben("kraftstoff", { fuhrpark: ["fuhrpark", "kraftstoff"] })).toBe(true);
  });

  it("kraftstoff et einsatzleiter restent LECTURE SEULE sous le standard (SOLL A1 inchange)", () => {
    for (const drole of ["kraftstoff", "einsatzleiter"]) {
      expect(darfFuhrparkSchreiben(drole), drole).toBe(false);
    }
  });
});
