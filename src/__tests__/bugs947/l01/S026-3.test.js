// ============================================================
//  BUGS-947 · L01 · S026-3 — une periode a l envers etait acceptee et stockee
//
//  Aucune etape ne verifiait que `bis` tombe apres `von`.
//  `abwesenheitDatumFehler` ne juge que le FORMAT, champ par champ, et le
//  champ Bis n'a pas de `min`. Une demande du 20 au 10 partait donc au
//  bureau, s'y approuvait, et le recouvrement de periodes la comparait a
//  l'envers.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S026-3 · une periode a l envers etait acceptee et stockee", () => {
  it("l ordre des deux dates est verifie, dans le formulaire", () => {
    expect(APP).toContain("    if(dFehler)return setFehler(datumFehlerWort(dFehler));if(von&&bis&&String(bis)<String(von))return setFehler(tt(\"Bis-Datum liegt vor Von-Datum.\"));");
  });

  it("elle tombe AVANT les autres gardes du geste", () => {
    const i=APP.indexOf("if(von&&bis&&String(bis)<String(von))");
    expect(i).toBeGreaterThan(-1);
    expect(APP.indexOf('if(typ==="vorschuss"',i)).toBeGreaterThan(i);
  });

  it("LA REGLE, rejouee sur des dates ISO", () => {
    const faux=(von,bis)=>!!(von&&bis&&String(bis)<String(von));
    expect(faux("2026-03-20","2026-03-10")).toBe(true);
    expect(faux("2026-03-10","2026-03-20")).toBe(false);
    expect(faux("2026-03-10","2026-03-10")).toBe(false);
    // un seul champ rempli reste permis (le formulaire l autorise)
    expect(faux("2026-03-10","")).toBe(false);
    expect(faux("","2026-03-10")).toBe(false);
    // et le piege d un tri de chaines : les ISO se comparent bien
    expect(faux("2026-12-31","2027-01-01")).toBe(false);
  });
});
