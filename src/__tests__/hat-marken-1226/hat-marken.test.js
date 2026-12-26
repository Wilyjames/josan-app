// K7 · 26.12.2026 — perf:hat_marken_1226 : les `:has()` des grands cadres, écrits avec un attribut. Même élément, même priorité ; éteint, rien ne change.
//  Le navigateur, lui, est interrogé par scripts/hat-marken-1226-pruefen (gleich.mjs : mêmes styles ; klicken.mjs : l'attribut dit toujours ce que `:has()` dirait).
import fs from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { cssEntfalten, gewicht, modulEntfalten, teilen } from "../../../scripts/lib/css-entfalten.mjs";
import { BLOECKE, ELTERN, hatMarken, hatStellen, lesbar, startBildMarke, tafelSetzen } from "../../../scripts/lib/css-hat-marken-1226.mjs";
import { sammeln, text } from "../../../scripts/hat-marken-1226.mjs";
import { HAT_MARKEN } from "../../lib/hatMarken1226.gen.js";
import { frage, gelesen, gemeint, schritte } from "../../lib/hatMarken1226.js";

const an = () => tafelSetzen(HAT_MARKEN.map(([name]) => ({ name }))), g = (s) => teilen(s, ",").map((x) => String(gewicht(x.trim())));
afterEach(() => tafelSetzen(null));

describe("la table", () => {
  it("est celle des sources (sinon : node scripts/hat-marken-1226.mjs)", () => { expect(fs.readFileSync("src/lib/hatMarken1226.gen.js", "utf8")).toBe(text(sammeln())); });
  it("ne demande que ce que le DOM dit lui-même ; :focus, :hover, :checked restent au navigateur", () => {
    expect(HAT_MARKEN.every(([, , a]) => lesbar(a))).toBe(true); expect(lesbar(".a:focus-visible")).toBe(false); expect(lesbar("input:checked")).toBe(false); expect(lesbar(".a:is(.b,.c)>li:nth-child(3)")).toBe(true);
  });
});

describe("la traduction", () => {
  it("garde la priorité de chaque règle des sources", () => {
    an(); let n = 0; for (const [, r, arg] of HAT_MARKEN) for (const c of r[0] === "*" ? [r.slice(1)] : r.split(",")) for (const s of [`${c}:has(${arg}) .y>b`, `${c || "div"}:not(:has(${arg})) .y`]) { const neu = hatMarken(s, gewicht); if (neu === s) continue; n++; expect(neu, s).not.toContain(":has("); expect(g(neu), s).toEqual(g(s)); }
    expect(n).toBeGreaterThan(150);
  });
  it("ne touche que l'élément qui porte le cadre", () => {
    expect(hatStellen("body:has(.maapp) .x")[0].rahmen).toEqual(["body"]); expect(hatStellen("body:not(:has(.maapp)):is(:has(.v2mz-kopf),:has(.mobbar)) .x")).toHaveLength(3);
    for (const s of [".content .sec:has(.maapp)", ".content :has(.maapp)", ".x:has(.maapp)", ".mainbar:has(+.nav-faden)", ".content-x:has(.maapp)", "body.x .y:not(:has(.maapp))"]) expect(hatStellen(s), s).toEqual([]);
  });
  it("paquet 2 : le bloc nommé, et seulement avec sa question ; un parent ou un voisin, quel qu'il soit", () => {
    expect(hatStellen(".shell .sec-b:has(.zp-impakt[open])")[0].rahmen).toEqual(["*.sec-b"]); expect(hatStellen(".sec:has(.zp-impakt[open]) .y")).toEqual([]); expect(hatStellen(".sec-bx:has(.zp-impakt[open])")).toEqual([]); expect(hatStellen(".x:not(.sec):has([data-anker=bk])")).toEqual([]);
    expect(hatStellen('.shell .content table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr')[0].rahmen).toEqual(["*"]); expect(hatStellen(".sec-b>.drow:is(.drow,.drow ~ *,:has(~.drow))")).toHaveLength(1);
    const da = new Set(HAT_MARKEN.map((m) => m[1] + m[2])); for (const [r, a] of BLOECKE) expect(da.has("*" + r + a), r + a).toBe(true); for (const a of ELTERN) expect(da.has("*" + a), a).toBe(true);   // une question que plus personne ne pose : à enlever de la liste
  });
  it("les guillemets d'un nom qui commence par un chiffre restent (sans eux, le navigateur jette la règle)", () => { an(); expect(hatMarken('body[data-ap="1213"]:has(.mobbar) .ja', gewicht)).toContain('[data-ap="1213"]'); });
  it("dans un module : la règle, le sélecteur gardé dans une chaîne, et sa suite dans un gabarit", () => {
    an(); const c = 'const SEITE = \'body:not(:has([data-anker="lage.tor"] .v2e-karte))\';\nexport const css = `${SEITE}:has(.mobbar) .x{color:red}\n.content:has(.abn-rahmen) .y{color:blue}`;', r = modulEntfalten(c).code;
    expect(r).not.toContain(":has("); expect(r.match(/data-hat-/g)).toHaveLength(3);
  });
  it("éteinte : la même feuille, le même module", () => { const css = "body:has(.maapp) .x{color:red}"; expect(cssEntfalten(css).css).toBe(css); expect(modulEntfalten("const a='body:has(.maapp)';").regeln).toBe(0); });
  it("l'écran de chargement : l'attribut est écrit d'avance, avec la même priorité", () => {
    const h = startBildMarke(fs.readFileSync("index.html", "utf8")); expect(h).toMatch(/<html data-hat-boot0 /); expect(h).not.toContain(":root:has(#boot0)"); expect(g(":root:where([data-hat-boot0]):not(#nie)")).toEqual(g(":root:has(#boot0)")); expect(() => startBildMarke("<html>")).toThrow();
  });
});

describe("dans l'app", () => {
  it("chaque choix de la question part du cadre", () => { expect(frage(">.a,.b:is(.c,.d)")).toBe(":scope >.a,:scope .b:is(.c,.d)"); });
  it("le chemin du cadre à ce qu'il contient, morceau par morceau", () => {
    expect(schritte(">tbody>tr>td:not([colspan]) :is(input,select)")).toEqual([[">", "tbody"], [">", "tr"], [">", "td:not([colspan])"], [" ", ":is(input,select)"]]); expect(schritte("~.mainbar+.nav-faden")).toEqual([["~", ".mainbar"], ["+", ".nav-faden"]]); expect(schritte('[data-anker="a.b"]')).toEqual([[" ", '[data-anker="a.b"]']]);
  });
  it("regarde les attributs que les questions lisent, et reconnaît ce qui les touche", () => {
    expect(gelesen(HAT_MARKEN)).toEqual(expect.arrayContaining(["class", "data-tab", "aria-busy", "role", "data-anker", "style"])); const m = gemeint(HAT_MARKEN); expect(m.klassen.has("maapp")).toBe(true); expect(m.sel).toContain("#komm-maquette"); expect(m.sel).toContain("[data-ps-tor]"); expect(m.sel).not.toContain("[style]");
  });
});
