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
  it("UNE source : verbrauch30Je (modules/material/bestandslage.js) sur les seuls mouvements « verbrauch »", () => {
    const zeile = APP.split("\n").find((l) => l.includes("verbrauch30:"));
    const m = zeile.match(/verbrauch30:(Array\.isArray\(mat\.bewegungen\)\?\(verbrauch30Je\(mat\.bewegungen\.filter\(b=>b&&b\.typ==="verbrauch"\)\)\.get\(a\.id\)\?\?0\):undefined)/);
    expect(m, "verbrauch30 se lit dans verbrauch30Je, pas en ligne").toBeTruthy();
    expect(APP).toMatch(/import \{[^}]*\bverbrauch30Je\b[^}]*\} from "\.\.\/modules\/material\/bestandslage\.js"/);
    const lauf = (bewegungen, id) => new Function("mat", "a", "verbrauch30Je", `return ${m[1]};`)({ bewegungen }, { id },
      (liste) => { const out = new Map(); for (const v of liste) out.set(v.artikelId, (out.get(v.artikelId) || 0) + v.menge); return out; });
    const B = [{ typ: "verbrauch", artikelId: "x", menge: 3 }, { typ: "ausgabe", artikelId: "x", menge: 50 }, { typ: "verbrauch", artikelId: "y", menge: 1 }];
    expect(lauf(B, "x")).toBe(3);
    expect(lauf(B, "z")).toBe(0);
    expect(lauf(undefined, "x")).toBeUndefined();
  });
});
