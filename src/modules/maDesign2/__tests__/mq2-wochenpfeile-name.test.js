// ============================================================
//  08.11 · MA-DESIGN-2c (A, recette APRÈS-A point 3) — « Nächste Woche » / « Vorherige Woche » : les flèches de
//  semaine du Plan portent leur nom accessible (aria-label) ET le même nom en texte masqué à l'œil (.mx-q-sr), que
//  la recette cherche (button filtré par texte). Le dessin ne bouge pas (44 × 44).
//   ① source : les deux flèches portent le texte masqué ; la règle .mx-q-sr ne prend aucune place ;
//   ② sonde (scripts/css-mobil/ma-plan-wochenpfeile.mjs, 390 et 1440) : trouvées par le nom, KW 46 → 47 → 46 ; 0 ;
//   ③ mutants : texte retiré (source et relevé) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const VOR = '<I d={CHEV} /><span className="mx-q-sr">{tt("Vorherige Woche")}</span></button>';
const NACH = '<I d={CHEV} /><span className="mx-q-sr">{tt("Nächste Woche")}</span></button>';
const SR = ".maapp .mx-q-sr{position:absolute;inline-size:0;block-size:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}";
const ok = (src) => src.includes('aria-label={tt("Vorherige Woche")}') && src.includes('aria-label={tt("Nächste Woche")}') && src.includes(VOR) && src.includes(NACH);

describe("MA-DESIGN-2c · flèches de semaine nommées", () => {
  it("① source et règle", () => { expect(ok(PLAN)).toBe(true); expect(MQ2_CSS).toContain(SR); });
  it("② sonde : trouvées par le nom, KW 46 → 47 → 46, 44 × 44", () => {
    const j = json("ma-plan-wochenpfeile.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    for (const w of ["390", "1440"]) {
      expect([j.tailles[w].kw0, j.tailles[w].kwNach, j.tailles[w].kwZurueck]).toEqual([46, 47, 46]);
      expect(j.tailles[w].groesse).toEqual([[44, 44], [44, 44]]);
    }
  });
  it("③ mutants → rouge", () => {
    expect(ok(PLAN.replace(NACH, '<I d={CHEV} /></button>'))).toBe(false);
    expect(ok(PLAN.replace(VOR, '<I d={CHEV} /></button>'))).toBe(false);
    const mu = json("ma-plan-wochenpfeile-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.tailles["1440"].fehler).toContain("Nächste Woche introuvable");
  });
});
