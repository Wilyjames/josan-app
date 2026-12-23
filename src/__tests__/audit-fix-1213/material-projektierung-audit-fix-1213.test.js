// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 (audit B MOYEN) — Material et Projektierung ne
//  disent plus « 0 Artikel » / « 0 Projektierungen » quand rien n'a été lu ;
//  les trois dernières listes natives (MaterialVerfolgung ×2, RechnungAbgleich)
//  deviennent des JosanWahl (en-têtes de groupe désactivés).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const lies = (p) => fs.readFileSync(p, "utf8");

describe("Z1 audit-fix 13.12 — Material, Projektierung, listes natives", () => {
  it("useMaterial rend gelesen / fehler", () => {
    const s = lies("src/modules/material/hooks.js");
    expect(s).toMatch(/laedt: q\.isLoading, gelesen: q\.data !== undefined && !ungelesen, fehler: \(!!q\.isError && q\.data === undefined\) \|\| ungelesen,/);
  });
  it("MaterialModulKopf : non lu → « Inventar nicht gelesen » et LeseFehlerHinweis, plus « 0 Artikel im Inventar »", () => {
    const s = lies("src/modules/material/components/MaterialModulKopf.jsx");
    expect(s).toMatch(/nichtGelesen \? tt\("Inventar nicht gelesen"\) : `\$\{artikel\} \$\{tt\("Artikel im Inventar"\)\}`/);
    expect(s).toMatch(/\{nichtGelesen && <LeseFehlerHinweis /);
  });
  it("Projektierung : la kennzahl dit « — » quand la liste n'est pas lue", () => {
    expect(lies("src/modules/projektierung/components/ProjektierungBereich.jsx")).toMatch(/kennzahl=\{\{ wert: listeNichtGelesen \? "—" : liste\.length, label: "Projektierungen" \}\}/);
  });
  it("plus de <select> ni d'<optgroup> dans MaterialVerfolgung et RechnungAbgleich", () => {
    for (const p of ["src/modules/material/components/MaterialVerfolgung.jsx", "src/modules/ln/components/RechnungAbgleich.jsx"]) {
      const s = lies(p).split("\n").filter((l) => !/^\s*(\/\/|\*)/.test(l)).join("\n");
      expect(s, p).not.toMatch(/<select\s|<\/select>|<optgroup\b/);
      expect(s, p).toMatch(/value="__gruppe_[a-z]+" disabled>/);
    }
  });
});
