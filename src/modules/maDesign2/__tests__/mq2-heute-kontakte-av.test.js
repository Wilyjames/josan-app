// ============================================================
//  09.11 · MA-DESIGN-2c (finitions, A 02:35Z) — Heute « Alles zur Schicht » › Kontakte : des initiales en LETTRES
//  (« FM », « FN ») se recouvraient — la seconde pastille cachait la seconde lettre de la première.
//   ① MaHeute marque les initiales de deux lettres (data-buchst) ; MQ2_CSS desserre la pile qui en porte ;
//   ② sonde navigateur (scripts/css-mobil/ma-heute-kontakte-av.mjs, dorian-hellmann, 412/1440, clair/sombre) : 0 ;
//   ③ mutants : règle retirée → rouge ; relevé du mutant (chevauchement rétabli) rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const HEUTE = readFileSync(new URL("../../ma-design/MaHeute.jsx", import.meta.url), "utf8");
const MARQUE = 'data-buchst={/^\\p{L}{2}$/u.test(initialen(k.name)) ? "" : undefined}';
const REGEL = ".maapp .mx-avs:has(.mx-av[data-buchst]) .mx-av:not(:first-child){margin-left:calc(var(--sp-1) / 2)}";
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));

describe("MA-DESIGN-2c · Kontakte : initiales lisibles", () => {
  it("① marque et règle", () => { expect(HEUTE).toContain(MARQUE); expect(MQ2_CSS).toContain(REGEL); });
  it("② sonde navigateur : 0", () => {
    const j = json("ma-heute-kontakte-av.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0); expect(Object.keys(j.faelle).length).toBe(4);
    for (const f of Object.values(j.faelle)) { expect(f.texte).toEqual(["FM", "FN"]); for (const l of f.luecken) expect(l).toBeGreaterThanOrEqual(0); }
  });
  it("③ mutants → rouge", () => {
    expect(MQ2_CSS.replace(REGEL, "")).not.toContain(REGEL);
    expect(HEUTE.replace(MARQUE, "")).not.toContain(MARQUE);
    const mu = json("ma-heute-kontakte-av-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
  });
});
