// ============================================================
//  LAUF 4 · ANC · DÉCISION C (tour 5) : « unterweisung-lesen » n'est pas lu
//  sur bestaetigung.zeile
//
//  La lecture relit le type de la Schicht du Plan (« Sicherheitsunterweisung
//  (UP), 8 h »). bestaetigung.zeile (SchichtBestaetigung.jsx) n'affiche que la
//  pastille d'état de la confirmation, le bandeau des changements et les
//  boutons de réponse : la valeur lue n'y est pas lisible. Les 9 citations
//  gardent donc leur nom de 8da506a72 (« mitarbeiter-schicht-bestaetigen »),
//  introuvables. Le banc lit la SOURCE du Drehbuch et du composant.
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";

const D = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/";
const lire = (f) => readFileSync(resolve(process.cwd(), f), "utf8");
const gesten = (f) => {
  const d = JSON.parse(lire(D + f));
  const l = Array.isArray(d) ? d : Object.values(d).find(Array.isArray) || [];
  return l.filter((g) => g && /\|unterweisung-lesen\|/.test(g.id || ""));
};

describe("ANC · décision C : unterweisung-lesen garde son nom d'origine", () => {
  const cas = [...gesten("2026-12-01.v3.json"), ...gesten("2026-12-02.v3.json")];
  it("les 9 gestes sont là", () => {
    expect(cas.map((g) => g.id.split("|")[3].split("#")[0]).sort())
      .toEqual(["M01", "M02", "M03", "M06", "M11", "M12", "M13", "M14", "M15"]);
  });
  for (const g of cas) {
    it(`${g.id} : lecture du Plan sur mitarbeiter-schicht-bestaetigen, sans ankerQuelle`, () => {
      const l = g.lesen.find((x) => x.schirm === "ma-tab:plan");
      expect(l.anker).toBe("mitarbeiter-schicht-bestaetigen");
      expect(l.ankerQuelle).toBeUndefined();
      expect(g.lesen.some((x) => x.anker === "bestaetigung.zeile")).toBe(false);
    });
  }
  it("bestaetigung.zeile ne rend ni « UP » ni « Sicherheitsunterweisung »", () => {
    const s = lire("src/modules/bestaetigung/components/SchichtBestaetigung.jsx");
    expect(s).toContain('data-anker="bestaetigung.zeile"');
    expect(s).not.toMatch(/Sicherheitsunterweisung|["'(]UP["')]/);
  });
});
