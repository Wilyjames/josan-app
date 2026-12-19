// V2 · T-A vague 2 · Pureté de L7 : aucun supabase, réseau ni stockage, même transitif ; aucune UI ; rien hors V2 ne l'importe.
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readdirSync, readFileSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const DIR = new URL("../", import.meta.url).pathname;
const MOTOREN = ["index.js", "tore.js", "vorpruefung.js", "ausfuehren.js", "wiederaufnahme.js", "wirkung.js"];

describe("Pureté de v2/ausfuehrung (CONTRAT §1)", () => {
  for (const f of MOTOREN) {
    it(`${f} : aucun supabase, réseau ni stockage, même transitif`, () => {
      expect(reinheit(join(DIR, f)).verboten).toEqual([]);
    });
  }
  it("aucun .jsx (pas d'UI)", () => {
    const alle = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? alle(join(d, n)) : [join(d, n)]));
    expect(alle(DIR).filter((x) => x.endsWith(".jsx"))).toEqual([]);
  });
  it("aucun fichier hors de la V2 n'importe v2/ausfuehrung (clé AUS = app identique)", () => {
    const SRC = new URL("../../../../", import.meta.url).pathname;
    const alle = (d) => readdirSync(d).flatMap((n) => {
      const p = join(d, n);
      if (n === "node_modules" || p.includes("/src/modules/v2/")) return [];
      return statSync(p).isDirectory() ? alle(p) : /\.(jsx?|mjs)$/.test(n) ? [p] : [];
    });
    expect(alle(SRC).filter((p) => /v2\/ausfuehrung/.test(readFileSync(p, "utf8")))).toEqual([]);
  });
});
