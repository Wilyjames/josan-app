// ============================================================
//  BUGS-947 · L01 · S024-4 — une tolerance Ist reglee a 0 devenait 15
//
//  `+data.stammdaten.istToleranz||15` : 0 est falsy, donc une tolerance
//  reglee EXPRES a zero devenait un quart d'heure. Les ecarts jusqu'a
//  quinze minutes etaient auto-confirmes et aucun avis d'Abweichung ne
//  partait — exactement ce que le reglage a 0 voulait empecher.
//  S024-5 est le meme defaut sur la meme ligne.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "../../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();

describe("S024-4 · une tolerance Ist reglee a 0 devenait 15", () => {
  it("zero est lu comme zero", () => {
    expect(APP).not.toContain("  const tol=+data.stammdaten.istToleranz||15;");
    expect(APP).toContain("  const tol=(()=>{const t=data.stammdaten.istToleranz;return(t===\"\"||t==null||isNaN(+t))?15:+t;})();");
  });

  it("LA REGLE, rejouee : seules l absence et l illisible retombent sur 15", () => {
    const regle=(t)=>(t===""||t==null||isNaN(+t))?15:+t;
    expect(regle(0)).toBe(0);
    expect(regle("0")).toBe(0);
    expect(regle(30)).toBe(30);
    expect(regle("")).toBe(15);
    expect(regle(null)).toBe(15);
    expect(regle(undefined)).toBe(15);
    expect(regle("abc")).toBe(15);
    // l ancienne regle, mot pour mot, pour montrer l ecart : le `||` sur une
    // valeur VENUE DES DONNEES, que le lint ne peut pas plier d avance.
    const ancienne=(t)=>+t||15;
    expect(ancienne(0)).toBe(15);
    expect(ancienne("0")).toBe(15);
    expect(ancienne(30)).toBe(30);
  });
});
