// A.u-app2 · FAUTE MIETE-STAMMDATEN (M1.c-material, décision Mietmaterial adoptée) — MaterialModulKopf et MaterialMiete
// reçoivent stammdaten : la règle « archive de Baustelle = fin quand le plan ne porte plus de jour à venir »
// (mieteEnde.js, stammdaten.baustellenArchiv) cesse d'être inerte. Sans le wagon du module, la prop est ignorée.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const balise = (nom) => { const i = APP.indexOf("<" + nom + " "); return i < 0 ? "" : APP.slice(i, APP.indexOf("/>", i)); };
describe("A.u-app2 · MIETE-STAMMDATEN", () => {
  for (const nom of ["MaterialModulKopf", "MaterialMiete"]) it(nom + " reçoit stammdaten={data.stammdaten}", () => {
    expect(balise(nom)).toContain("stammdaten={data.stammdaten}");
  });
});
