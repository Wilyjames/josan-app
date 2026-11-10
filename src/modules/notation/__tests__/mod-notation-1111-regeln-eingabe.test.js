// ============================================================
//  MOD-NOTATION 1111 · ⑥ — UN MALUS NE POUVAIT PAS SE TAPER AU CLAVIER.
//
//  MESURÉ AU NAVIGATEUR (Chromium, 360 px, ?demo=dispo, « ⚙ Bewertungsregeln »,
//  champ « Stellungnahme », valeur −5) : sélectionner le champ et taper
//  « -7 » rendait « 07 » ; le vider rendait « 0 » ; « -3 » sur le champ vidé
//  rendait « 03 ». Cause : chaque frappe passait par `+v || 0`. Un champ
//  `type=number` qui ne contient que « - » rend la valeur "" — le panneau la
//  changeait en 0, React réécrivait « 0 » dans le champ et le signe était
//  perdu. Or TOUS les coûts du barème sont négatifs : le chiffre tapé
//  devenait positif et la porte le refusait (« muss 0 oder negativ sein »).
//
//  Le panneau garde donc le champ VIDE tant qu'il n'y a pas de nombre
//  (`regelZahl`), et la porte refuse un barème où il manque un nombre — au
//  lieu d'enregistrer "" comme une valeur.
// ============================================================
import { describe, it, expect } from "vitest";
import { regelZahl, regelnFehler, notationRegelnMitStandard, puenktlichkeitDelta } from "../logic.js";

describe("mod-notation 1111 ⑥ · la frappe d'un champ du barème", () => {
  it("un champ vide (ou réduit à « - ») reste VIDE : il ne devient pas 0", () => {
    expect(regelZahl("")).toBe("");
    expect(regelZahl(null)).toBe("");
    expect(regelZahl(undefined)).toBe("");
  });
  it("un nombre lisible devient ce nombre, signe compris", () => {
    expect(regelZahl("-7")).toBe(-7);
    expect(regelZahl("0")).toBe(0);
    expect(regelZahl("15")).toBe(15);
    expect(regelZahl("-2.5")).toBe(-2.5);
    expect(regelZahl(-3)).toBe(-3);
  });
  it("l'illisible ne devient pas un nombre", () => {
    expect(regelZahl("abc")).toBe("");
    expect(regelZahl("5,5")).toBe("");
  });
});

describe("mod-notation 1111 ⑥ · la porte refuse un barème où il manque un nombre", () => {
  const mit = (p) => notationRegelnMitStandard(p);
  it("un coût laissé vide", () => {
    expect(regelnFehler(mit({ deltas: { stellungnahme: "" } }))).toMatch(/keine Zahl/);
  });
  it("le Startwert laissé vide", () => {
    expect(regelnFehler(mit({ startwert: "" }))).toMatch(/zwischen 1 und 100/);
  });
  it("un réglage de ponctualité laissé vide — hier il s'enregistrait tel quel", () => {
    for (const k of ["bonus", "toleranzMinuten", "leichtMinuten", "leichtDelta", "starkDelta"])
      expect(regelnFehler(mit({ puenktlichkeit: { [k]: "" } })), k).toMatch(/keine Zahl/);
  });
  it("un palier laissé vide — hier « mittel » vide passait et valait 0", () => {
    expect(regelnFehler(mit({ stufen: { mittel: "" } }))).toMatch(/keine Zahl/);
    expect(regelnFehler(mit({ stufen: { gut: "" } }))).toMatch(/keine Zahl/);
  });
  it("le barème standard et un barème réglé complet passent toujours", () => {
    expect(regelnFehler(null)).toBe(null);
    expect(regelnFehler(mit({ deltas: { stellungnahme: -7 }, puenktlichkeit: { bonus: 0 } }))).toBe(null);
    expect(puenktlichkeitDelta(40, mit({ puenktlichkeit: { starkDelta: -7 } }))).toBe(-7);
  });
});
