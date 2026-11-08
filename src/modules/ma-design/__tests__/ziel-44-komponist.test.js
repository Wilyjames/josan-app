// ============================================================
//  08.11.2026 · FIX-HEUTE ② (inventaire n°19, A 16:11Z) — le champ d'écriture .mx-comp input à 42 px passe à la cible
//  --mx-ziel (44 px), comme son bouton d'envoi (.mx-sendb, FIX-TEAM). Réglé dans le GÉNÉRATEUR (palette-zu-modul.cjs) :
//  une régénération de ma-app.js le garde.
//  ① la règle de ma-app.js : hauteur résolue ≥ 44 px (jeton lu dans ma-app-tokens.js) ; ② le générateur porte la même règle.
//  Mutant : height:42px remis → ROUGE (① et ②).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const ziel = Number((/--mx-ziel:(\d+)px;/.exec(MA_APP_TOKENS_CSS) || [])[1]);
const hoehe = (css) => {
  const r = /\.maapp \.mx-comp input\{([^}]*)\}/.exec(css);
  if (!r) return NaN;
  const h = (/(?:^|;)height:([^;]+)/.exec(r[1]) || [])[1] || "";
  if (h === "var(--mx-ziel)") return ziel;
  const px = /^(\d+(?:\.\d+)?)px$/.exec(h);
  return px ? Number(px[1]) : NaN;
};
const GEN = readFileSync(new URL("../../../../scripts/maquette/palette-zu-modul.cjs", import.meta.url), "utf8");

describe("FIX-HEUTE ② · champ d'écriture ≥ 44 px", () => {
  it("① ma-app.js : .mx-comp input ≥ 44 px", () => {
    expect(ziel).toBe(44);
    expect(hoehe(MA_APP_CSS)).toBeGreaterThanOrEqual(44);
    expect(hoehe(MA_APP_CSS.replace(".mx-comp input{flex:1;min-width:0;height:var(--mx-ziel)", ".mx-comp input{flex:1;min-width:0;height:42px"))).toBeLessThan(44);
  });
  it("② le générateur pose la même règle (régénération sûre)", () => {
    expect(GEN).toContain('".maapp .mx-comp input{flex:1;min-width:0;height:var(--mx-ziel);text-overflow:ellipsis;border-radius:calc(var(--mx-ziel) / 2);"');
  });
});
