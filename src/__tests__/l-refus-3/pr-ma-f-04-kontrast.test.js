// ============================================================
//  L-REFUS-3 · PR-ma-f-04 (11.11.2026) — Team MA › Chats : l'heure d'un fil NON LU
//  (komm12-ma-premium.css, `.mx-team-unread .mx-l1>small`) était #00a884 sur blanc,
//  3,03:1, sous le seuil WCAG AA de 4,5:1 pour un texte de 12 px. ROUGE AVANT : ②.
//  La teinte reste celle du vert de la messagerie (#008069, la nuance « texte »
//  de la même famille) ; les SURFACES (bouton d'envoi, pastille) gardent #00a884.
// ============================================================
import fs from "node:fs";
import postcss from "postcss";
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";

const CSS = fs.readFileSync("src/lib/komm12-ma-premium.css", "utf8");
const regeln = []; postcss.parse(CSS).walkRules((r) => r.walkDecls((d) => regeln.push({ sel: r.selector, prop: d.prop, wert: d.value.trim(), zeile: r.source.start.line })));
const dunkel = (sel) => /data-theme="?dark"?/.test(sel);
const jeton = (nom, imDunkeln) => { let v = null; for (const r of regeln) if (r.prop === nom && dunkel(r.sel) === imDunkeln) v = r.wert; return v; };
const aufloesen = (w, imDunkeln) => { const m = /^var\((--[\w-]+)\)$/.exec(w); return m ? jeton(m[1], imDunkeln) : w; };
const regel = regeln.filter((r) => /mx-team-unread \.mx-l1>small/.test(r.sel) && r.prop === "color").pop();

describe("PR-ma-f-04 · heure d'un fil non lu ≥ 4,5:1", () => {
  it("① la règle existe", () => { expect(regel).toBeTruthy(); });
  it("② clair : sur blanc ≥ 4,5:1", () => {
    const f = aufloesen(regel.wert, false);
    expect(f, `l. ${regel.zeile} color:${regel.wert}`).toMatch(/^#[0-9a-f]{6}$/i);
    expect(kontrast(f, "#ffffff"), `l. ${regel.zeile} ${regel.wert} = ${f}`).toBeGreaterThanOrEqual(4.5);
  });
  it("③ sombre : sur la ligne (#202c33) ≥ 4,5:1", () => {
    const f = aufloesen(regel.wert, true);
    expect(kontrast(f, "#202c33"), `${regel.wert} = ${f}`).toBeGreaterThanOrEqual(4.5);
  });
  it("④ la teinte ne change pas plus que nécessaire : un vert sarcelle (G > R, G ≥ B), et les surfaces gardent #00a884", () => {
    const f = aufloesen(regel.wert, false); const [r, g, b] = [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16));
    expect(g > r && g >= b, f).toBe(true);
    expect(jeton("--wa-knopf", false)).toBe("#00a884");
  });
});
