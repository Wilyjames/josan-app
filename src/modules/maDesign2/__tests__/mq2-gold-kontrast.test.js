// ============================================================
//  08.11 · MA-DESIGN-2b (A, inventaire MA M16) — « 150 SA » (.mx-fnc.v) et « vorbei » (.mx-wk-c b i) ≥ 4,5:1.
//  Mesuré à l'écran (sonde ma-plan-gold-kontrast.mjs, Plan KW 45, 390 et 1269) : en clair 3,75:1 (--mx-gold-tief sur
//  --akzent-weich) → 4,91:1 par le jeton C.maGoldText ; en sombre (data-theme="dark") déjà 8,54 / 5,45:1, inchangé.
//  ① le jeton, lu sur les couleurs de la coque (--akzent-weich clair, et le blanc) ; ② la règle, en clair seulement,
//  sans hex dans stil.js ; ③ la sonde verte, son mutant rouge ; ④ mutants : règle retirée, jeton remis sur l'ancien or.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { C } from "../../../styles/tokens.js";
import { MQ2_CSS } from "../stil.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const STIL = readFileSync(new URL("../stil.js", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const k = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const hell = MA_APP_TOKENS_CSS.slice(MA_APP_TOKENS_CSS.indexOf('html:not([data-theme="dark"]) .maapp{'));
const tok = (n) => new RegExp(`--${n}:(#[0-9A-Fa-f]{6});`).exec(hell)[1];
const REGEL = `html:not([data-theme="dark"]) .maapp :is(.mx-fnc.v,.mx-wk-c b i){color:${C.maGoldText}}`;
const gruen = (css, farbe = C.maGoldText) => css.includes(REGEL.replace(C.maGoldText, farbe)) && k(farbe, tok("akzent-weich")) >= 4.5;

describe("MA-DESIGN-2b · or des petits libellés du Plan (M16)", () => {
  it("① jeton C.maGoldText ≥ 4,5:1 sur --akzent-weich et sur blanc ; l'ancien or n'y fait que 3,75", () => {
    expect(k(C.maGoldText, tok("akzent-weich"))).toBeGreaterThanOrEqual(4.5);
    expect(k(C.maGoldText, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(k(tok("mx-gold-tief"), tok("akzent-weich"))).toBeLessThan(4.5);
  });
  it("② la règle, en clair seulement, sans hex écrit dans stil.js", () => {
    expect(gruen(MQ2_CSS)).toBe(true);
    expect(STIL).toContain("html:not([data-theme=\"dark\"]) .maapp :is(.mx-fnc.v,.mx-wk-c b i){color:${C.maGoldText}}");
    expect(STIL).not.toMatch(/#[0-9A-Fa-f]{6}\b/);
  });
  it("③ sonde : verte (clair 4,91, sombre 5,45), mutant rouge", () => {
    const j = json("ma-plan-gold-kontrast.json"); const m = json("ma-plan-gold-kontrast-mutant.json");
    expect(j.rot).toBe(0);
    expect(Object.keys(j.faelle)).toEqual(["hell-390", "hell-1269", "dunkel-390", "dunkel-1269"]);
    for (const f of Object.values(j.faelle)) { expect(f.min).toBeGreaterThanOrEqual(4.5); expect(f.texte.sort()).toEqual(["150 SA", "vorbei"]); }
    expect(m.mutant).toBe(true); expect(m.rot).toBeGreaterThan(0); expect(m.faelle["hell-390"].min).toBe(3.75);
  });
  it("④ mutants : règle retirée, jeton remis sur --mx-gold-tief → rouge", () => {
    expect(gruen(MQ2_CSS.replace(REGEL, ""))).toBe(false);
    expect(gruen(MQ2_CSS, tok("mx-gold-tief"))).toBe(false);
  });
});
