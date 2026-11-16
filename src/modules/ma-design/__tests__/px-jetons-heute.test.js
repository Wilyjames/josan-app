// ============================================================
//  08.11.2026 · FIX-HEUTE ③ (inventaire n°10 et n°41, A 16:11Z) — px bruts → jetons, dans ma-app.js ET son générateur.
//  ① n°10 : les cibles hors du flux (.mx-hero .mx-meta .mx-hm, .mx-sec-h .mx-r, .mx-nub .mx-lnk, lien de Josan) lisent
//     --mx-ziel, plus aucun « 44px » dans un calc ;
//  ② n°41 : le chevron des tuiles « Meine Woche » (.mx-tkwk .mx-i) : top / right en --sp-3, taille --mx-ic-xs (13 px) ;
//  ③ le générateur (palette-zu-modul.cjs) porte les mêmes règles.
//  Mutants : « 44px » remis dans le calc de .mx-hm, ou top:11px remis au chevron → ROUGE.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const GEN = readFileSync(new URL("../../../../scripts/maquette/palette-zu-modul.cjs", import.meta.url), "utf8");
const regel = (css, sel) => { const r = []; const re = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}", "g"); let m; while ((m = re.exec(css))) r.push(m[1]); return r; };
const roh = (decl) => /\b\d+(?:\.\d+)?px\b/.test(decl);
const zehn = (css) => regel(css, ".maapp .mx-hero .mx-meta .mx-hm").filter((d) => /margin-block/.test(d));
const chevron = (css) => regel(css, ".maapp .mx-tkwk .mx-i");

describe("FIX-HEUTE ③ · px bruts → jetons (n°10, n°41)", () => {
  it("① n°10 : aucune cible hors flux en « 44px » brut", () => {
    expect(zehn(MA_APP_CSS).length).toBeGreaterThanOrEqual(1);
    for (const d of zehn(MA_APP_CSS)) { expect(d).toContain("var(--mx-ziel)"); expect(roh(d)).toBe(false); }
    expect(MA_APP_CSS).not.toMatch(/calc\([^)]*44px/);
    const mutant = MA_APP_CSS.replace(".mx-hm{min-height:var(--mx-ziel);margin-block:calc((1.45em - var(--mx-ziel)) / 2)}", ".mx-hm{min-height:var(--mx-ziel);margin-block:calc((1.45em - 44px) / 2)}");
    expect(zehn(mutant).some(roh)).toBe(true);
  });
  it("② n°41 : chevron en jetons, --mx-ic-xs = 13 px", () => {
    expect(MA_APP_TOKENS_CSS).toMatch(/--mx-ic-xs:13px;/);
    const c = chevron(MA_APP_CSS);
    expect(c.length).toBe(1);
    for (const p of ["top", "right", "width", "height"]) expect(c[0]).toMatch(new RegExp(`(^|;)${p}:var\\(--`));
    expect(roh(c[0])).toBe(false);
    expect(roh(chevron(MA_APP_CSS.replace("top:var(--sp-3);right:var(--sp-3);width:var(--mx-ic-xs)", "top:11px;right:var(--sp-3);width:var(--mx-ic-xs)"))[0])).toBe(true);
  });
  it("③ le générateur porte les mêmes règles", () => {
    expect(GEN).not.toContain("1.45em - 44px");
    expect(GEN).toContain(".maapp .mx-tkwk .mx-i{position:absolute;top:var(--sp-3);right:var(--sp-3);width:var(--mx-ic-xs);height:var(--mx-ic-xs);");
  });
});
