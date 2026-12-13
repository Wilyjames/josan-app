// ============================================================
//  Z1-HF4 (13.12.2026) — audit A l. 183 : le rapport de couverture compte TOUT (règles, modèles, étapes, cloches,
//  événements, signaux du Netz) et reste égal au code. Lecture seule.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abdeckung, tabelle, netzPlanSignale } from "../../../../scripts/zwilling/katalog-abdeckung-voll.mjs";

describe("l. 183 · couverture complète du catalogue", () => {
  it("le rapport porte exactement le tableau calculé", () => {
    const doc = readFileSync("docs/zwilling/KATALOG-ABDECKUNG-1213.md", "utf8");
    const m = /<!-- abdeckung-voll:debut -->\n([\s\S]*?)\n<!-- abdeckung-voll:fin -->/.exec(doc);
    expect(m).not.toBeNull();
    expect(m[1]).toBe(tabelle());
  });
  it("tout est rattaché sauf le signal nommé ; les 132 types de cloche du catalogue (+ le non sûr) sont comptés", () => {
    const a = abdeckung();
    for (const g of [a.regeln, a.modelle, a.ketten, a.glocken, a.ereignisse]) expect(g.rattachees).toBe(g.gesamt);
    expect(a.glocken.gesamt).toBe(133);
    expect(a.signale.ohne).toEqual(["baustelle_abgeschlossen"]);
    expect(netzPlanSignale().length).toBeGreaterThanOrEqual(6);
    expect(a.zeilenMitAnker + a.zeilenOhne).toBe(a.katalog);
  });
});
