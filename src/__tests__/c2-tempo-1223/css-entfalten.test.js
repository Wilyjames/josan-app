// C2-VITESSE · 23.12.2026 — perf:css_entfalten_1223 : même sens, même priorité, même place ; éteint = aucun plugin.
import { describe, expect, it } from "vitest";
import { cssEntfalten, cssEntfaltenPlugin, entfaltenFilter, gewicht, modulEntfalten, selektorEntfalten } from "../../../scripts/lib/css-entfalten.mjs";

describe("css entfalten", () => {
  it("écrit la liste, garde le début et la fin du sélecteur", () => {
    expect(selektorEntfalten(".x > :is(.a, .b):hover")).toBe(".x > .a:hover,.x > .b:hover");
    expect(selektorEntfalten(".x :first-child:is(.a,.b)::before")).toBe(".x .a:first-child::before,.x .b:first-child::before");
    expect(selektorEntfalten(".x :where(.a,.b)")).toBe(".x :where(.a),.x :where(.b)");
    expect(selektorEntfalten(".z, .x :is(.a,.b)")).toBe(".z,.x .a,.x .b");
  });
  it("garde la priorité du plus fort de la liste", () => {
    for (const s of [".x :is(h1,.a)", ".x :is(#i,.a .b,button[type])", ".x :first-child:is(h1,.a.b)", ":is(.a:not(.b),p:nth-child(2n + 1))"]) {
      const l = selektorEntfalten(s); expect(l).not.toBe(s); const g = gewicht(s); expect(g).not.toBeNull();
      const teile = []; let t = 0, c = ""; for (const x of l) { if (x === "(") t++; if (x === ")") t--; if (x === "," && !t) { teile.push(c); c = ""; } else c += x; } teile.push(c);
      expect(teile.length).toBeGreaterThan(1); for (const x of teile) expect(gewicht(x), `${s} → ${x}`).toEqual(g);
    }
  });
  it("au doute, ne touche à rien", () => {
    for (const s of [".x:is(.a,.b)", ":is(.a)", ".x :is(.a,:hover)", ".x :is(.a,:unbekannt)", "&:hover :is(.a,.b)", ".x :is(.a,.b) .c", ".x :not(.a,.b)", "*:is(.a,.b)"]) expect(selektorEntfalten(s)).toBe(s);
  });
  it("une feuille : seulement les sélecteurs ; valeurs, @media, guillemets et commentaires restent", () => {
    const css = '@media (min-width:1px){/* :is(.q,.r) */ :is(.a,.b){content:"} :is(.c,.d){";margin:0 1px}}\n@supports selector(:is(.a,.b)){.k{color:red}}';
    const r = cssEntfalten(css); expect(r.regeln).toBe(1);
    expect(r.css).toContain('.a,.b{content:"} :is(.c,.d){";margin:0 1px}}'); expect(r.css).toContain("@supports selector(:is(.a,.b)){");
    expect(cssEntfalten(':is(.a,.b){content:"').regeln).toBe(0);
  });
  it("un module : un sélecteur avec ${…} reste, les autres sortent, les trous gardent leur place", () => {
    const code = "const s=`${A}:is(.a,.b){color:${F}} .x :is(.c,.d){margin:${M}}${N}`;const f=\"a:is(.a,.b){\";";
    expect(modulEntfalten(code)).toEqual({ regeln: 1, code: "const s=`${A}:is(.a,.b){color:${F}} .x .c,.x .d{margin:${M}}${N}`;const f=\"a:is(.a,.b){\";" });
  });
  it("éteint par défaut : aucun plugin ; allumé : un, au build, sur src sans les tests", () => {
    for (const v of [undefined, "", "1", "aus"]) expect(cssEntfaltenPlugin({ VITE_PERF_CSS_ENTFALTEN_1223: v })).toEqual([]);
    const [p, ...rest] = cssEntfaltenPlugin({ VITE_PERF_CSS_ENTFALTEN_1223: "an" }); expect(rest).toEqual([]); expect(p.apply).toBe("build");
    const w = process.cwd().split("\\").join("/"); expect(entfaltenFilter(`${w}/src/styles.js?x`)).toBe(true); expect(entfaltenFilter(`${w}/src/__tests__/a.js`)).toBe(false); expect(entfaltenFilter(`${w}/node_modules/a.js`)).toBe(false);
  });
});
