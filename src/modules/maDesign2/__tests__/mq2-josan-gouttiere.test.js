// ============================================================
//  09.11 · MA-DESIGN-2c (APRÈS-A 01:08Z) — bande Josan de fin de page et panneau « Frage an Josan » bord à bord :
//  ils suivent la gouttière des cartes (téléphone 16, bureau 32 de chaque côté).
//   ① les règles (MQ2_CSS, jetons) ; ② sonde (scripts/css-mobil/ma-josan-gouttiere.mjs, dorian + milan, 412/1440) : 0 ;
//   ③ mutants : règle retirée (source), marges annulées (relevé) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const TEL = '.maapp .macontent>.jd-band-ende,.maapp .macontent>[data-anker="assistent.feld"]{margin-inline:var(--sp-4)}';
const DK = '.maapp:has(.mx-side) .macontent>.jd-band-ende,.maapp:has(.mx-side) .macontent>[data-anker="assistent.feld"]{margin-inline:calc(var(--sp-4) * 2)}';

describe("MA-DESIGN-2c · bande et panneau Josan dans la gouttière", () => {
  it("① règles", () => { expect(MQ2_CSS).toContain(TEL); expect(MQ2_CSS).toContain(DK); expect(MQ2_CSS.indexOf(DK)).toBeGreaterThan(MQ2_CSS.indexOf(TEL)); });
  it("② sonde : 0", () => {
    const j = json("ma-josan-gouttiere.json"); expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    for (const f of Object.values(j.faelle)) { expect(f.band).toEqual(f.soll); expect(f.feld).toEqual(f.soll); }
  });
  it("③ mutants → rouge", () => {
    expect(MQ2_CSS.replace(TEL, "")).not.toContain(TEL);
    const mu = json("ma-josan-gouttiere-mutant.json"); expect(mu.mutant).toBe(true); expect(mu.rot).toBe(8);
  });
});
