// ============================================================
//  08.11.2026 · MA-DESIGN (A, B.rouges : audit-knopf-ohne-grund) — un bouton de Heute qui refuse dit pourquoi.
//  Les 6 boutons `disabled` sans title (MaHeute.jsx : Zur Unterschrift, Nächste Schicht, Aushang, tâche de la liste ;
//  HeuteHeld.jsx : Zur Unterschrift, Alles unterschrieben) portent title={cond ? tt("…") : ""}.
//  Mutant tué : un title retiré → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const DATEIEN = ["../MaHeute.jsx", "../../maHeute/components/HeuteHeld.jsx"];
const knoepfe = (src) => (src.match(/<button\b[^>]*>/g) || []).filter((b) => /\bdisabled\b/.test(b));

describe("Heute · chaque bouton désactivé dit pourquoi", () => {
  it("aucun <button disabled> sans title, et jamais un title vide constant", () => {
    let n = 0;
    for (const f of DATEIEN) {
      const src = readFileSync(new URL(f, import.meta.url), "utf8");
      for (const b of knoepfe(src)) {
        n++;
        expect(b, `${f} : ${b.slice(0, 90)}`).toMatch(/\btitle=\{[^}]*tt\(|\btitle=\{tt\(/);
      }
    }
    expect(n).toBeGreaterThanOrEqual(6);
  });
});
