// ============================================================
//  A59 (19.12.2026) — GARDE : aucun fichier sous src/modules/v2/** n'importe bestaetigung/logic.js ni bestaetigung/hooks.js
//  (import statique, réexport ou import()). Leur chaîne atteint la paie ; la confirmation arrive par l'hôte hors V2 (MaHeute :
//  prop `bestaetigung` de V2TerrainMa). Les commentaires ne comptent pas.
//  NB : la fermeture TRANSITIVE de plusieurs fichiers V2 atteint encore logic.js par un import() de QuellenBand.jsx
//  (→ einsatzsteuerung/wochePruefen.js → … → lohn) : préexistant, hors de ce garde, signalé à COORD (A59).
// ============================================================
import { describe, it, expect } from "vitest";
import { readdirSync, statSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const V2 = resolve(__dirname, "..");
const alle = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  if (statSync(p).isDirectory()) return n === "__tests__" ? [] : alle(p);
  return /\.m?jsx?$/.test(n) ? [p] : [];
});
const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const VERBOTEN = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["'][^"']*\/bestaetigung\/(logic|hooks)(\.js)?["']/;

describe("A59 · aucun import de bestaetigung/(logic|hooks) sous v2/**", () => {
  for (const f of alle(V2)) {
    it(f.slice(V2.length + 1), () => {
      expect(VERBOTEN.test(ohneKommentare(readFileSync(f, "utf8")))).toBe(false);
    });
  }
  it("le garde mord : une ligne d'import interdite est vue, la même en commentaire ne l'est pas", () => {
    expect(VERBOTEN.test(ohneKommentare('import { x } from "../../../bestaetigung/logic.js";'))).toBe(true);
    expect(VERBOTEN.test(ohneKommentare('const m = import("../../bestaetigung/hooks.js");'))).toBe(true);
    expect(VERBOTEN.test(ohneKommentare('// import { x } from "../../../bestaetigung/logic.js";'))).toBe(false);
    expect(VERBOTEN.test(ohneKommentare('import { maeClientAn } from "../../../bestaetigung/maeClient.js";'))).toBe(false);
  });
});
