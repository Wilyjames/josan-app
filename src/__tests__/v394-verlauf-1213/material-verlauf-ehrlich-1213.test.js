// ============================================================
//  Z1 · V394 (13.12.2026) ① — « Bedarf aus der Historie » (material/bestandslage.js bedarfPrognose) sous la clé
//  zwilling:verlauf_ehrlich_1213. Cas : aucun historique, peu (1 et 2 Baustellen), assez (3), mélange ; clé AUS = hier.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { bedarfPrognose, mitBestand } from "../../modules/material/bestandslage.js";
import { VERLAUF_EHRLICH_SCHALTER, MATERIAL_MINDEST } from "../../lib/zwilling/verlaufEhrlich.js";

const an = () => _readFromFuerBank({ [VERLAUF_EHRLICH_SCHALTER]: "an" });
const aus = () => _readFromFuerBank({});
afterEach(() => _readFromFuerBank(null));

const h = (name, menge, team = 4, tage = 1) => ({ baustelleTyp: "BÜP Nord", name, menge, teamGroesse: team, tage });
const E = { baustelleTyp: "BÜP Nord", teamGroesse: 4, tage: 1 };
const EIN = [h("Warnweste", 4)];
const ZWEI = [h("Warnweste", 4), h("Warnweste", 8, 8)];
const DREI = [h("Warnweste", 4), h("Warnweste", 8, 8), h("Warnweste", 6, 4)];

describe("V394 ① · clé AUS : le calcul d'hier, à l'octet", () => {
  for (const [n, hist] of [["0", []], ["1", EIN], ["2", ZWEI], ["3", DREI]]) {
    it(`${n} Baustelle(s) : même liste qu'avec la carte illisible, aucun champ « verlauf »`, () => {
      _readFromFuerBank(null); const ref = JSON.stringify(bedarfPrognose(E, hist, {}));
      aus(); const x = bedarfPrognose(E, hist, {});
      expect(JSON.stringify(x)).toBe(ref); expect(x.verlauf).toBeUndefined();
      expect(mitBestand(x, []).verlauf).toBeUndefined();
    });
  }
  it("hier : UNE Baustelle suffisait à prédire (le défaut de la ligne 394)", () => {
    aus(); const [v] = bedarfPrognose(E, EIN, {});
    expect(v).toMatchObject({ name: "Warnweste", menge: 4, quelle: "Ø aus 1 ähnlichen Baustelle(n)" });
  });
});

describe("V394 ① · clé AN", () => {
  // 24.12.2026, ordre du Chef : plus de minimum (hier : trois Baustellen). La base se lit dans « quelle ».
  it("dès la première Baustelle", () => { expect(MATERIAL_MINDEST).toBe(1); });
  it("aucun historique : la liste est vide ET le dit", () => {
    an(); const x = bedarfPrognose(E, [], {});
    expect(x).toHaveLength(0);
    expect(x.verlauf).toMatchObject({ faelle: 0, kein: true });
    expect(x.verlauf.text).toBe("Noch kein Verlauf: diese Baustelle wurde noch nie mit Material geplant — keine Prognose.");
  });
  for (const [n, hist] of [[1, EIN], [2, ZWEI]]) it(`${n} Baustelle(s) : la quantité est proposée, et sur combien elle s'appuie est dit`, () => {
    aus(); const ref = JSON.stringify(bedarfPrognose(E, hist, {}));
    an(); const x = bedarfPrognose(E, hist, {});
    expect(JSON.stringify(x)).toBe(ref); expect(x).toHaveLength(1); expect(x.verlauf).toBeUndefined();
    expect(x[0].quelle).toBe(`Ø aus ${n} ähnlichen Baustelle(n)`);
  });
  it("la base suit la liste jusqu'à l'écran (mitBestand)", () => {
    an(); const x = bedarfPrognose(E, [], {}); expect(mitBestand(x, []).verlauf.text).toBe(x.verlauf.text);
  });
  it("3 Baustellen : la proposition d'hier, sans avertissement", () => {
    aus(); const ref = JSON.stringify(bedarfPrognose(E, DREI, {}));
    an(); const x = bedarfPrognose(E, DREI, {});
    expect(JSON.stringify(x)).toBe(ref); expect(x.verlauf).toBeUndefined();
    expect(x[0].quelle).toBe("Ø aus 3 ähnlichen Baustelle(n)");
  });
  it("mélange : l'article vu trois fois et celui vu une fois sont proposés, chacun avec sa base", () => {
    an(); const x = bedarfPrognose(E, [...DREI, h("Leuchte", 2)], {});
    expect(x.map((v) => [v.name, v.quelle])).toEqual([["Warnweste", "Ø aus 3 ähnlichen Baustelle(n)"], ["Leuchte", "Ø aus 1 ähnlichen Baustelle(n)"]]);
    expect(x.verlauf).toBeUndefined();
  });
  it("les règles par personne (sans historique) restent proposées", () => {
    an(); const x = bedarfPrognose(E, [], { jePerson: [{ name: "Helm", menge: 1 }] });
    expect(x.map((v) => v.name)).toEqual(["Helm"]); expect(x.verlauf.kein).toBe(true);
  });
});

describe("V394 ① · l'écran (src/legacy/App.jsx) : UNE ligne modifiée, aucune ajoutée", () => {
  it("le volet « Vorschlag aus ähnlichen Einsätzen » dit la base quand la liste la porte, sinon la phrase d'hier", async () => {
    const { readFileSync } = await import("node:fs");
    const s = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(s).toContain('{vs.verlauf?<div className="hint" data-verlauf-ehrlich={vs.verlauf.kein?"kein":"zu_wenig"}>{tt(vs.verlauf.text)}</div>:!vs.length&&<div className="hint">{tt("Diese Baustelle wurde noch nie mit Material geplant — es gibt nichts, woraus sich etwas ableiten ließe.")}</div>}');
    expect(s).toContain("const vs=mitBestand(bedarfVorschlag(b,title),inventar);");   // la base suit la liste par mitBestand
  });
});
