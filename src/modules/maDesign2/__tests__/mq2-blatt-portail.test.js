// ============================================================
//  08.11 · MA-DESIGN-2b (A, essai de train de 1b : n301 ④ « un portail de plus se justifie par écrit ») — le portail
//  de Blatt.jsx est déclaré dans le tableau de n301 (avec MaKopfSlot de 1b) : un seul appel, cible = la racine .maapp,
//  jamais le corps, la raison écrite. Mutants : repli vers le corps ; portail vers le corps ; second appel ; raison ôtée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const BLATT = readFileSync(new URL("../Blatt.jsx", import.meta.url), "utf8");
const N301 = readFileSync(new URL("../../../__tests__/n301-das-kreuz-lag-unter-der-kopfzeile.test.js", import.meta.url), "utf8");
const regel = (s) => (s.match(/createPortal\(/g) || []).length === 1
  && /const wurzel = document\.querySelector\("\.maapp"\);\s*return wurzel \? createPortal\(blatt, wurzel\) : blatt;/.test(s)
  && !/document\.body/.test(s) && /n°301/.test(s);

describe("MA-DESIGN-2b · le portail de la feuille, déclaré (n301 ④)", () => {
  it("déclaré dans n301 à côté de MaKopfSlot (1b), et conforme", () => {
    expect(N301).toContain('"modules/ma-design/MaKopfSlot.jsx", "modules/maDesign2/Blatt.jsx"');
    expect(regel(BLATT)).toBe(true);
  });
  it("mutants → rouge", () => {
    expect(regel(BLATT.replace('document.querySelector(".maapp");', 'document.querySelector(".maapp") || document.body;'))).toBe(false);
    expect(regel(BLATT.replace("return wurzel ? createPortal(blatt, wurzel) : blatt;", "return createPortal(blatt, document.body);"))).toBe(false);
    expect(regel(BLATT + "\nconst x = () => createPortal(null, null);")).toBe(false);
    expect(regel(BLATT.replace(/n°301/g, "n301"))).toBe(false);
  });
});
