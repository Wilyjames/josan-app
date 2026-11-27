// ============================================================
//  TAGESBERICHT · DESIGN3 (M8, « le design TB.2 en prod ») — LA FEUILLE CLÉ AUS RESTE CELLE D'HIER, À L'OCTET.
//  Le nettoyage profond ne touche QUE les règles qui passent par [data-design] (posé par le module sous la clé
//  tagesbericht:design). Ce banc prend toutes les AUTRES règles de la feuille construite du module (sélecteur, bloc
//  @media / @supports parent, déclarations, dans l'ordre) et compare leur empreinte à celle de la base df25e5eebc
//  (origin/m9/tb-schrift2), mesurée par ce banc sur la base. Il compte aussi la couche commune : chaque --tbd-* fixé
//  avec m3/tb-design3b est défini, et aucune ne porte de hex (styles.test ② le garde pour toute la feuille).
//  Témoin : une règle hors clé modifiée change l'empreinte.
// ============================================================
import { describe, it, expect } from "vitest";
import postcss from "postcss";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

const sha = (x) => createHash("sha256").update(x).digest("hex");
function ausRegeln(css) {
  const out = [];
  postcss.parse(css).walkRules((r) => {
    if (/data-design/.test(r.selector)) return;
    const eltern = []; for (let p = r.parent; p && p.type === "atrule"; p = p.parent) eltern.unshift("@" + p.name + " " + p.params);
    const decls = []; r.walkDecls((d) => { decls.push(d.prop + ":" + d.value + (d.important ? "!important" : "")); });
    out.push(eltern.join(" ") + " | " + r.selector + " {" + decls.join(";") + "}");
  });
  return out;
}
// mesurée sur df25e5eebc (git show df25e5eebc:src/styles/tagesbericht.js), même fonction
const BASIS = { n: 706, sha: "11d0706bccf150cd0b706fe7097864d38435cd4e55592aa924e5c3d0cf0e308a" };

describe("design3 · la feuille clé AUS", () => {
  it("les règles hors [data-design] sont celles de df25e5eebc, à l'octet (même nombre, même empreinte)", () => {
    const r = ausRegeln(TAGESBERICHT_CSS);
    if (process.env.D3_FEUILLE_MESSEN) { appendFileSync(process.env.D3_FEUILLE_MESSEN, JSON.stringify({ n: r.length, sha: sha(r.join("\n")) }) + "\n"); return; }
    expect(r.length).toBe(BASIS.n);
    expect(sha(r.join("\n"))).toBe(BASIS.sha);
  });
  it("témoin : une règle hors clé touchée change l'empreinte", () => {
    const r = ausRegeln(TAGESBERICHT_CSS.replace(".tb-modul{display:flex;", ".tb-modul{display:grid;"));
    expect(sha(r.join("\n"))).not.toBe(BASIS.sha);
  });
  it("la couche commune --tbd-* est définie (noms fixés avec m3/tb-design3b), sans hex", () => {
    const noms = ["bg", "card", "line", "line-weich", "ink", "body", "muted", "gold", "gold-tief", "gold-blass", "nacht", "ok", "ok-fl", "warn", "warn-fl",
      "gefahr", "gefahr-fl", "info", "info-fl", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "r-s", "r", "r-l", "r-xl", "schatten", "t-xs", "t-sm", "t-md", "t-lg", "t-xl", "t-xxl"];
    for (const n of noms) expect(TAGESBERICHT_CSS, "--tbd-" + n).toMatch(new RegExp("--tbd-" + n + ":[^;}]+[;}]"));
    const def = TAGESBERICHT_CSS.match(/:root \.tb-modul\[data-design\]\{[^}]+\}/);
    expect(def).not.toBeNull();
    expect(def[0]).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    for (const [px, n] of [["4px", "s1"], ["8px", "s2"], ["12px", "s3"], ["16px", "s4"], ["24px", "s5"], ["32px", "s6"], ["48px", "s7"]]) expect(def[0]).toContain(`--tbd-${n}:${px}`);
  });
});

// 2e passe, n° 1 : la gérante ne veut plus de barre colorée à gauche dans Mein. Pour chaque classe, on rejoue la cascade
// (règle de base, puis les règles [data-design] qui la visent, dans l'ordre) et la largeur finale du bord gauche est ≤ 1 px.
function bordGauche(css, cls) {
  let w = 0;
  const px = (v) => { const m = String(v).match(/(^|\s)(\d+(?:\.\d+)?)px\b/); return m ? Number(m[2]) : (/^0\b|none/.test(v) ? 0 : null); };
  postcss.parse(css).walkRules((r) => {
    if (r.parent && r.parent.type === "atrule") return;
    const vise = r.selector.split(",").some((x) => new RegExp("\\." + cls + "$").test(x.trim()) && (!/\[data-theme/.test(x)));
    if (!vise) return;
    r.walkDecls((d) => {
      if (d.prop === "border" || d.prop === "border-inline-start") { const v = px(d.value); if (v != null) w = v; }
      if (d.prop === "border-inline-start-width" || d.prop === "border-width") { const v = px(d.value); if (v != null) w = v; }
    });
  });
  return w;
}
describe("design3 2e passe · n° 1 : plus de barre colorée à gauche (Mein)", () => {
  const KLASSEN = ["tb-funktion", "tb-vorrat-fall", "tb-ablauf-schritt", "tb-lernen-vorschlag", "tb-angaben", "tb-zg-karte", "tb-ziel-karte", "tb-entwuerfe", "tb-konflikt-zwei"];
  it("la feuille clé AN : chaque bord gauche finit à 1 px au plus", () => {
    for (const k of KLASSEN) expect(bordGauche(TAGESBERICHT_CSS, k), k).toBeLessThanOrEqual(1);
  });
  it("témoin : la barre or de la Disposition remise à 3 px est vue", () => {
    const m = TAGESBERICHT_CSS.replace(".tb-modul[data-design] .tb-funktion{gap:var(--tbd-s5);padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);",
      ".tb-modul[data-design] .tb-funktion{gap:var(--tbd-s5);padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-inline-start:3px solid var(--tbd-or);");
    expect(m).not.toBe(TAGESBERICHT_CSS);
    expect(bordGauche(m, "tb-funktion")).toBe(3);
  });
  it("témoin : la feuille clé AUS garde ses barres (règle de base seule)", () => {
    const aus = TAGESBERICHT_CSS.split("\n").filter((l) => !/data-design/.test(l)).join("\n");
    expect(bordGauche(aus, "tb-funktion")).toBeGreaterThan(1);
  });
});

describe("design3 · la couche montée (retour de la gérante : « trop serré, rien n'est aligné »)", () => {
  const def = () => TAGESBERICHT_CSS.match(/:root \.tb-modul\[data-design\]\{[^}]+\}/)[0];
  it("les jetons (révision 2 de la charte, 27.11) : 40 px entre les sections, grille au pas de 20, lignes de 56, cellules à 20", () => {
    for (const t of ["--tbd-sektion:40px", "--tbd-grille-gap:20px", "--tbd-zeile:56px", "--tbd-zelle-x:20px"]) expect(def()).toContain(t);
  });
  it(".tb-d3-raster : 12 colonnes, gap 24, 1200 px au plus, centrée ; tableaux : colonnes fixes, 100 %, même marge, nombres à droite", () => {
    expect(TAGESBERICHT_CSS).toMatch(/\.tb-modul\[data-design\] \.tb-d3-raster\{display:grid;grid-template-columns:repeat\(12,minmax\(0,1fr\)\);gap:var\(--tbd-grille-gap\);[^}]*max-width:var\(--tbd-breite\);margin-inline:auto/);
    expect(TAGESBERICHT_CSS).toMatch(/:where\(table:not\(\[role=grid\]\):not\(\.tb-matrix>table\)\)\{table-layout:fixed;width:100%/);
    expect(TAGESBERICHT_CSS).toMatch(/:where\(table:not\(\[role=grid\]\):not\(\.tb-matrix>table\)\) :where\(th,td\)\{height:var\(--tbd-zeile\);padding:0 var\(--tbd-zelle-x\);[^}]*background:transparent/);
    expect(TAGESBERICHT_CSS).toMatch(/:is\(\[data-zahl\],\.tb-zahl,\.tb-num\)\{text-align:end;font-variant-numeric:tabular-nums\}/);
  });
});
