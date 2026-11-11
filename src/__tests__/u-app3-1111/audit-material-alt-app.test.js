// u-app3 · audit M2.audit-material, anciens défauts (audit-1111-material-e-alte-befunde.rouge.test.js, m2/audit-material-1111) — les
// deux cas qui sont dans App.jsx, repris mot pour mot ; les autres cas de ce banc sont dans les modules (leurs porteurs).
//   VT2609 material-4 : le bandeau « ANNULLIERT » de l'onglet Woche ne compte que la semaine affichée ;
//   VT2609 material-6 : le volet Überbestand reçoit une consommation sur 30 jours produite (plus la lecture morte a.verbrauch30).
// Rouge sur la prod c15b37dde7, vert sur a/u-app3-c-1111.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("ALT · VT2609 material-4 — le bandeau « ANNULLIERT » de l'onglet Woche ne compte que la semaine affichée", () => {
  it("stornoMat est filtré par la semaine", () => {
    const zeile = APP.split("\n").find((l) => l.includes("const stornoMat=useMemo("));
    expect(zeile).toMatch(/wi|woche|week|monday|KW/i);
  });
});

describe("ALT · VT2609 material-6 — le volet Überbestand reçoit une consommation sur 30 jours", () => {
  it("un fichier source produit verbrauch30 (sinon App.jsx passe toujours undefined)", () => {
    const zeile = APP.split("\n").find((l) => l.includes("verbrauch30:"));
    expect(zeile).toBeTruthy();
    expect(zeile, "App.jsx relit a.verbrauch30 d'une fiche du catalogue qui ne le porte jamais").not.toMatch(/verbrauch30:a\.verbrauch30/);
  });
});
