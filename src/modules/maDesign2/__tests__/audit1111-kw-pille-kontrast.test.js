// ============================================================
//  11.11.2026 · AUDIT MOD-MA-DESIGN — Plan, en-tête de la semaine : la pastille « DIESE WOCHE » / « VORBEI ».
//  La règle M16 (08.11, stil.js) donnait l'or de texte C.maGoldText aux petits libellés posés sur --akzent-weich ;
//  depuis l'en-tête nuit du Plan (ma-app.js : `.mx-q-plan .mx-wk-c b i` = fond --mx-gold, texte --mx-nacht), elle
//  l'emportait encore en clair (spécificité 0,4,1 contre 0,3,2 : `:is()` pèse son argument le plus fort) : or sombre sur or — mesuré à l'écran (360, clair)
//  rgb(122,98,41) sur rgb(176,137,60) = 1,8:1. Après : --mx-nacht sur l'or, ≥ 4,5:1 ; « 150 SA » garde M16.
//  Le banc rejoue la cascade (spécificité, puis ordre : la coque, puis la feuille de Plan/Stunden posée après elle).
// ============================================================
import { describe, it, expect } from "vitest";
import { MQ2_CSS } from "../stil.js";
import { C } from "../../../styles/tokens.js";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const k = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
/** Spécificité [classes+attributs+pseudo-classes, éléments] ; :is()/:not() comptent leur argument le plus fort. */
const spez = (sel) => {
  let s = sel, a = 0, b = 0;
  for (let m; (m = /:(?:is|not)\(([^()]*(?:\([^()]*\))?[^()]*)\)/.exec(s));) {
    const teile = m[1].split(",").map(spez).sort((x, y) => y[0] - x[0] || y[1] - x[1]);
    a += teile[0][0]; b += teile[0][1]; s = s.replace(m[0], " ");
  }
  a += (s.match(/\.[\w-]+|\[[^\]]+\]/g) || []).length;
  b += (s.replace(/\.[\w-]+|\[[^\]]+\]|[>+~]/g, " ").match(/[a-z][\w-]*/gi) || []).length;
  return [a, b];
};
/** Les règles qui touchent la pastille de l'en-tête du Plan, dans un thème, avec la déclaration demandée. */
const regeln = (css, quelle, prop, dunkel) => [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, sels, decl], i) => {
  const wert = (new RegExp(`(?:^|;)\\s*${prop}:([^;]+)`).exec(decl) || [])[1];
  if (!wert) return [];
  return sels.split(/,(?![^(]*\))/).map((x) => x.trim()).filter((sel) => /(\.mx-wk-c b i\)?|,\.mx-wk-c b i\))$/.test(sel) || /:is\([^)]*\.mx-wk-c b i\)$/.test(sel))
    .filter((sel) => (dunkel ? !/:not\(\[data-theme="?dark"?\]\)/.test(sel) : !/^(html)?\[data-theme="?dark"?\]/.test(sel)))
    .map((sel) => ({ sel, wert: wert.trim(), spez: spez(sel), quelle, i }));
});
const sieger = (prop, css2 = MQ2_CSS, dunkel = false) => [...regeln(MA_APP_CSS, 0, prop, dunkel), ...regeln(css2, 1, prop, dunkel)]
  .sort((x, y) => x.spez[0] - y.spez[0] || x.spez[1] - y.spez[1] || x.quelle - y.quelle || x.i - y.i).pop();
const hex = (v) => { const m = /^var\((--[\w-]+)\)$/.exec(v); return m ? hex(new RegExp(`${m[1]}:([^;]+);`).exec(MA_APP_TOKENS_CSS)[1].trim()) : v; };

describe("audit 11.11 · Plan : la pastille de la KW se lit sur son or", () => {
  it("la spécificité comptée est celle du navigateur", () => {
    expect(spez('html:not([data-theme="dark"]) .maapp :is(.mx-fnc.v,.mx-wk-c b i)')).toEqual([4, 1]);   // :is() pèse son argument le plus fort (.mx-fnc.v), même pour la pastille
    expect(spez(".maapp .mx-q-plan .mx-wk-c b i")).toEqual([3, 2]);
    expect(spez('html:not([data-theme="dark"]) .maapp .mx-q-plan .mx-wk-c b i')).toEqual([4, 3]);
  });
  it("clair : le fond est l'or de l'en-tête, le texte gagnant fait ≥ 4,5:1", () => {
    const fond = sieger("background"), text = sieger("color");
    expect(fond.sel).toBe(".maapp .mx-q-plan .mx-wk-c b i");
    expect(hex(fond.wert)).toMatch(/^#[0-9A-F]{6}$/i);
    expect(k(hex(text.wert), hex(fond.wert)), `${text.sel} → ${text.wert}`).toBeGreaterThanOrEqual(4.5);
  });
  it("sombre : inchangé, ≥ 4,5:1 aussi", () => {
    const fond = sieger("background", MQ2_CSS, true), text = sieger("color", MQ2_CSS, true);
    expect(text.sel).toBe(".maapp .mx-q-plan .mx-wk-c b i");
    expect(k(hex(text.wert), hex(fond.wert))).toBeGreaterThanOrEqual(4.5);
  });
  it("mutant : sans la règle de l'audit, l'or de texte M16 retombe sur l'or (< 3:1)", () => {
    const ohne = MQ2_CSS.replace('html:not([data-theme="dark"]) .maapp .mx-q-plan .mx-wk-c b i{color:var(--mx-nacht)}', "");
    expect(ohne).not.toBe(MQ2_CSS);
    const text = sieger("color", ohne);
    expect(text.wert).toBe(C.maGoldText);
    expect(k(hex(text.wert), hex(sieger("background", ohne).wert))).toBeLessThan(3);
  });
  it("M16 reste : « 150 SA » (.mx-fnc.v) garde son or de texte en clair", () => {
    expect(MQ2_CSS).toContain(`html:not([data-theme="dark"]) .maapp :is(.mx-fnc.v,.mx-wk-c b i){color:${C.maGoldText}}`);
  });
});
