// ============================================================
//  09.11 · MA-DESIGN-2c (feuille démo de la recette) — Heute « Diese Woche » : une Baustelle sans code (« Kaiserslautern
//  Hbf », monde réel) débordait de la tuile du jour. Le libellé tient dans sa tuile (« … »), le nom entier en title.
//   ① la règle (MQ2_CSS, jetons) et le title de la tuile ;
//   ② sonde (scripts/css-mobil/ma-heute-woche.mjs, dorian-hellmann + MA-13, 412/1440) : 0 débordement, codes palette
//      inchangés ; ③ mutant (règle annulée) : 8 débordements → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const HEUTE = readFileSync(new URL("../../ma-design/MaHeute.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const REGEL = ".maapp .mx-week .mx-day i{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}";

describe("MA-DESIGN-2c · « Diese Woche » : le nom de Baustelle tient dans sa tuile", () => {
  it("① règle et title", () => {
    expect(MQ2_CSS).toContain(REGEL);
    expect(HEUTE).toContain('title={s && s.baustelle ? String(s.baustelle) : undefined}');
  });
  it("② sonde : 0", () => {
    const j = json("ma-heute-woche.json"); expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    expect(j.faelle["dorian-hellmann-412"].tage[0].title).toMatch(/Kaiserslautern|Zweibrücken|Pirmasens/);
  });
  it("③ mutant → rouge", () => {
    const mu = json("ma-heute-woche-mutant.json"); expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(MQ2_CSS.replace(REGEL, "")).not.toContain(REGEL);
  });
});
