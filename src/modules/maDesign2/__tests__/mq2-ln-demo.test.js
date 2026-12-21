// ============================================================
//  08.11 · MA-DESIGN-2b (jeton A, App.jsx L1464) — le monde palette garde SON state:ln ; la démo normale
//  garde ses semeurs LN génériques (contre-test).
//   ① la ligne : `d.paletteWelt ? (S.ln||{}) : seedeDemoLnManagement(d.weeks, seedeDemoLn(d.weeks, S.ln||{}))` ;
//   ② contre-test : démo normale (sans ?welt=palette) → paletteWelt absent, les semeurs donnent des LN ;
//   ③ paletteVersen verse aussi `ln` au magasin (useMaLnOffen lit state:ln, pas l'état React).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { demoData } from "../../../lib/demoData.js";
import { seedeDemoLn } from "../../ln/repository.js";
import { seedeDemoLnManagement } from "../../ln/managementRepository.js";
import { AUCH_MAGAZIN, paletteVersen } from "../paletteVersen.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("MA-DESIGN-2b · state:ln du monde palette / démo normale", () => {
  it("① App.jsx : semeurs LN génériques seulement hors monde palette", () => {
    const l = APP.split("\n").find((x) => x.startsWith("    setLnStateS(import.meta.env.DEV&&d.paletteWelt?"));
    expect(l).toContain("setLnStateS(import.meta.env.DEV&&d.paletteWelt?(S.ln||{}):seedeDemoLnManagement(d.weeks,seedeDemoLn(d.weeks,S.ln||{})));");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("② contre-test : la démo normale n'est pas le monde palette, et ses semeurs LN tournent", () => {
    const d = demoData();
    expect(d.paletteWelt).toBeFalsy();
    const ln = seedeDemoLnManagement(d.weeks, seedeDemoLn(d.weeks, (d.demoStates || {}).ln || {}));
    expect(Object.keys(ln).length).toBeGreaterThan(Object.keys((d.demoStates || {}).ln || {}).length);
  });
  it("③ paletteVersen verse `ln` au magasin (monde palette seulement)", async () => {
    expect(AUCH_MAGAZIN).toContain("ln");
    const mag = {}; const io = { lies: async (k, fb) => (k in mag ? mag[k] : fb), schreib: async (k, v) => { mag[k] = v; } };
    await paletteVersen({ paletteWelt: true, weeks: [], demoStates: { ln: { "a|0|0": { st: "geprueft" } } } }, io);
    expect(mag["state:ln"]).toEqual({ "a|0|0": { st: "geprueft" } });
    const leer = {}; await paletteVersen({ weeks: [], demoStates: { ln: { x: 1 } } }, { ...io, schreib: async (k, v) => { leer[k] = v; } });
    expect(leer).toEqual({});
  });
});
