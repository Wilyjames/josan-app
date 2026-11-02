// ============================================================
//  BUGS-947 / L10 · S089-2 — L'ECART NEGATIF DU MOIS ETAIT ANNONCE UNE
//  HEURE TROP BAS.
//
//  Le fait : `Math.floor(-30 / 60)` vaut -1, et les minutes etaient tirees
//  d'une valeur absolue. -30 min s'ecrivait donc « -1:30 » — une heure et
//  demie en moins au lieu d'une demi-heure — et -90 min « -2:30 ».
//  Ce chiffre est celui que l'ecran montre au-dessus du bouton qui ferme le
//  mois : c'est sur lui que la decision se prend. Le format vit desormais en
//  logique pure (`stundenText`), ou un banc l'atteint sans rendre l'ecran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stundenText as std } from "../../../modules/abschluss/logic.js";

describe("S089-2 · les minutes negatives gardent leur heure", () => {
  it("les deux cas mesures du rapport", () => {
    expect(std(-30)).toBe("-0:30");
    expect(std(-90)).toBe("-1:30");
  });

  it("le negatif est le miroir exact du positif", () => {
    for (const m of [0, 1, 30, 59, 60, 61, 90, 119, 120, 599, 601, 1439]) {
      expect(std(m)).toBe(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`);
      if (m > 0) expect(std(-m)).toBe("-" + std(m));
    }
  });

  it("zero n'a pas de signe, et le vide vaut zero", () => {
    expect(std(0)).toBe("0:00");
    expect(std(-0)).toBe("0:00");
    expect(std(null)).toBe("0:00");
    expect(std(undefined)).toBe("0:00");
    expect(std("")).toBe("0:00");
  });

  it("une heure pleine negative ne gagne pas de minutes", () => {
    expect(std(-60)).toBe("-1:00");
    expect(std(-120)).toBe("-2:00");
  });
});

describe("S089-2 · et c'est bien CE formateur que l'ecran du mois utilise", () => {
  it("MonatsAbschluss n'en garde aucune copie", () => {
    const src = readFileSync(
      new URL("../../../modules/abschluss/components/MonatsAbschluss.jsx", import.meta.url), "utf8");
    expect(src).toContain("const std = stundenText;");
    expect(src).not.toContain("Math.abs(min || 0) % 60");
  });
});
