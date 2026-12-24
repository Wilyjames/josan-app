// C2-VITESSE · 23.12.2026 — perf:css_entfalten_1223 : même sens, même priorité, même place ; éteint = aucun plugin.
import { describe, expect, it } from "vitest";
import { MITTE_MAX, cssEntfalten, cssEntfaltenPlugin, entfaltenFilter, gewicht, modulEntfalten, selektorEntfalten, teilen } from "../../../scripts/lib/css-entfalten.mjs";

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
  it("24.12 : une règle entière dans une parenthèse devient une liste, chacune à la priorité de la plus forte", () => {
    expect(selektorEntfalten(":is(.m .a:has(.x), .m .a :has(.x))")).toBe(".m .a:has(.x),.m .a :has(.x)");
    expect(selektorEntfalten(":is(.m .a, .b):not(.c *)")).toBe(".m .a:not(.c *),.b:not(.nie):not(.c *)");
    for (const q of [":is(.m .a, .b)", ":is(html[x] .a > h3, .b.c :is(h2, h4), #i p)", ":is(.a .b:not(:has(> :nth-child(5))), :is(.c, .d):not(:has(> table > tbody > tr:nth-child(5))), .e.f > .g):not(.z *)"]) {
      const l = teilen(selektorEntfalten(q), ","); expect(l.length).toBeGreaterThan(1); for (const x of l) expect(gewicht(x), `${q} → ${x}`).toEqual(gewicht(q));
    }
  });
  it("24.12 : une liste de classes au milieu, devant une simple balise, devient une liste", () => {
    expect(selektorEntfalten("html[t] :is(.a, .b) button:hover")).toBe("html[t] .a button:hover,html[t] .b button:hover");
    expect(selektorEntfalten(":is(.a,.b) > :where(button):is(.k, :where(button))")).toBe(".a > :where(button):is(.k, :where(button)),.b > :where(button):is(.k, :where(button))");
    expect(selektorEntfalten(":is(.a,.b) :is(p, li)")).toBe(".a p,.b p,.a li,.b li");
    const viele = Array.from({ length: MITTE_MAX + 1 }, (_, i) => ".k" + i).join(",");
    for (const q of [":is(.a,.b) .c", ":is(.a,h1) p", ":is(.a.b,.c) p", ".x:is(.a,.b) p", ":is(.a,.b):hover p", ":is(.a,.b) *", ":where(.a,.b) p", `:is(${viele}) p`]) expect(selektorEntfalten(q), q).toBe(q);
  });
  it("24.12 : au doute, la parenthèse reste (pseudo-élément, :has dans :has, forme inconnue)", () => {
    for (const q of [":is(.a .b, .c::before)", ":is(.a .b, .c:unbekannt)", ":is(.a .b, &.c)"]) expect(selektorEntfalten(q), q).toBe(q);
    expect(selektorEntfalten(":is(.a .b:has(.c:has(.d)), .e)")).toMatch(/^:is\(\.a \.b:has\(\.c:has\(\.d\)\)\),/);   // la forme nulle reste sous :is(), qui la pardonne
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
