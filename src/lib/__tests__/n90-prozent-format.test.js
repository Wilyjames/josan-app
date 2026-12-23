// ============================================================
//  12.08 · DÉFAUT n°90 — LES POURCENTAGES ÉCHAPPAIENT AU FORMAT ALLEMAND
//  QUE TOUS LES MONTANTS RESPECTENT.
//
//  Mesuré sur le même écran, à la même seconde, sur FINALTEST-BAU-002 :
//
//      Kosten  3.828,70 €     ← virgule
//      Marge   4.28 %         ← point
//
//  `euro()` remplace le point par une virgule depuis toujours ; les marges
//  sortaient en `x + " %"` — le nombre brut de JavaScript. Une quinzaine
//  d'endroits, sur tous les écrans chiffrés du cockpit.
//
//  Et la MÊME marge se lisait **4,3 %** au tableau de rentabilité et
//  **4,28 %** dans la simulation : deux arrondis en amont (`Math.round(x*1000)/10`
//  d'un côté, `R2` de l'autre) pour un seul fait. Deux chiffres pour la même
//  chose, encore — mais cette fois à la virgule près.
// ============================================================
import { describe, it, expect } from "vitest";
import { prozent, euro } from "../format.js";

describe("n°90 · un pourcentage se lit comme un montant", () => {
  it("① la virgule décimale, comme partout ailleurs dans l'app", () => {
    expect(prozent(4.28)).toBe("4,3 %");
    expect(prozent(-770.83)).toBe("-770,8 %");
  });

  it("② une décimale — les deux écrans cessent de se contredire", () => {
    // Tableau : Math.round(4.2825 * 1000) / 10 = 4.3 ; simulation : R2 = 4.28.
    expect(prozent(4.3)).toBe(prozent(4.28));
  });

  it("③ pas de « ,0 » — aucun lecteur allemand n'écrit « 12,0 % »", () => {
    expect(prozent(12)).toBe("12 %");
    expect(prozent(0)).toBe("0 %");
    expect(prozent(292)).toBe("292 %");
  });

  it("④ une marge absente reste un tiret, jamais un zéro", () => {
    expect(prozent(null)).toBe("—");
    expect(prozent(undefined)).toBe("—");
    expect(prozent("wat")).toBe("—");
  });

  it("⑤ zéro est un chiffre, pas une absence — la nuance compte", () => {
    expect(prozent(0)).not.toBe("—");
  });

  it("⑥ jamais de point décimal dans la sortie (23.12. : le point des milliers, lui, est celui d'euro())", () => {
    for (const v of [1.05, -0.049, 99.999, 1234.56, 0.04])
      expect(prozent(v), String(v)).not.toMatch(/\.(?!\d{3}(?!\d))/);
  });

  it("⑦ le séparateur est le MÊME que celui des euros", () => {
    expect(euro(4.28)).toContain(",");
    expect(prozent(4.28)).toContain(",");
  });

  it("⑧ l'arrondi ne fabrique pas de faux zéro négatif", () => {
    expect(prozent(-0.04)).toBe("0 %");
  });
});
