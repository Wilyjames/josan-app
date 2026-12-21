// ============================================================
//  09.11 · MA-DESIGN-2c (finitions) — Tank, tuile « Rest » de nuit : un montant négatif gardait le rouge de jour
//  (contraste 2,6). ① règle (MQ2_CSS, jeton --mx-rot-nacht) ; ② sonde (scripts/css-mobil/ma-tank-rest-kontrast.mjs,
//  sverre-morgental, 412/1440, clair/sombre) : contraste ≥ 4,5 ; ③ mutant (rouge de jour) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const REGEL = ".maapp .mx-tkwk button.mx-on b.neg{color:var(--mx-rot-nacht)}";

describe("MA-DESIGN-2c · Tank : Rest négatif lisible sur la nuit", () => {
  it("① règle", () => { expect(MQ2_CSS).toContain(REGEL); });
  it("② sonde ≥ 4,5", () => {
    const j = json("ma-tank-rest-kontrast.json"); expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    for (const f of Object.values(j.faelle)) expect(f.kontrast).toBeGreaterThanOrEqual(4.5);
  });
  it("③ mutant → rouge", () => {
    const mu = json("ma-tank-rest-kontrast-mutant.json"); expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(MQ2_CSS.replace(REGEL, "")).not.toContain(REGEL);
  });
});
