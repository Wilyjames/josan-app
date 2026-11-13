// ============================================================
//  12.11.2026 · CLAUSE 441 — « NACH NUTZUNG ORDNEN » COUPÉ DANS LE TIROIR DU TÉLÉPHONE.
//
//  Relevé sans navigateur (calcul CSS + police Inter de l'app, public/fonts) :
//  les entrées du menu (noms de Zentrale, 13,5 px fixes) ne se coupent à
//  aucune largeur ni aucun cran. Une seule vraie coupure : l'interrupteur
//  « Nach Nutzung ordnen », écrit en var(--fs-sm), grandit avec le cran
//  (26 px au cran 200 sur téléphone) alors que le tiroir est plafonné à
//  86vw. Il s'ellipsait au téléphone en portrait, 280–430 px, crans 125 à
//  200 (jusqu'à 130 px de manque). La règle du 18.07 tient (une ligne, pas
//  d'Umbruch) : c'est la taille qui s'arrête à ce que le tiroir contient.
//  Correction du 12.11 (preuve chef-preuves) : couché (844×390) la marche
//  Telefon ne s'applique pas, la police y vaut 24 px et le texte TENAIT ;
//  la borne ne vaut donc que sous 820 px, et le couché ne change pas (⑤).
//
//  Géométrie (refonte/side.js et styles.js, ≤ 1020 px) : tiroir
//  min(86vw, --side-w-max) sous 820 px, min(86vw, 344px) au-dessus ;
//  .side padding 14 px de chaque côté ; .side-ordnung padding 0 10 px ;
//  bouton gap 10 px ; le signe ☐ compté à 1em au pire (police de repli).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";
import { REFONTE_SIDE_CSS } from "../side.js";
import { css as HAUS_CSS } from "../../../styles.js";
import { fsVariablen, SCHRIFT_STUFEN } from "../../../lib/ui-schrift.js";

const SEL = ".side .side-nav>.side-ordnung .side-ordnung-b";
const TEXT = "Nach Nutzung ordnen";
let ctx = null;
beforeAll(() => {
  GlobalFonts.registerFromPath(fileURLToPath(new URL("../../../../public/fonts/inter-latin.woff2", import.meta.url)), "InterBanc441");
  ctx = createCanvas(10, 10).getContext("2d");
});

/** Les blocs de premier niveau de la feuille : [entête, corps]. */
function bloecke(text) {
  const out = []; let tiefe = 0, start = 0, kopf = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") { if (tiefe === 0) { kopf = text.slice(start, i).replace(/\/\*[\s\S]*?\*\//g, "").trim(); start = i + 1; } tiefe++; }
    else if (text[i] === "}") { tiefe--; if (tiefe === 0) { out.push([kopf, text.slice(start, i)]); start = i + 1; } }
  }
  return out;
}
const letzteGroesse = (regeln) => {
  let wert = null;
  for (const m of regeln.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!m[1].replace(/\/\*[\s\S]*?\*\//g, "").split(",").map((x) => x.trim()).includes(SEL)) continue;
    const f = /(?:^|;)\s*font-size:([^;]+)/.exec(m[2]); if (f) wert = f[1].trim();
  }
  return wert;
};
/** La taille que la refonte (dernière feuille de l'app) donne au bouton : « bureau » hors media,
 *  « tiroir » (téléphone portrait) = la dernière d'un bloc @media (max-width:820px), puis (max-width:1020px),
 *  sinon celle du bureau ; « couche » = (max-width:1020px) puis bureau. */
function schriftRegel(ort = "tiroir") {
  const b = bloecke(REFONTE_SIDE_CSS);
  const bureau = letzteGroesse(b.filter(([k]) => !k.startsWith("@")).map(([k, c]) => `${k}{${c}}`).join("\n"));
  if (ort === "bureau") return bureau;
  const im = (re) => letzteGroesse(b.filter(([k]) => re.test(k)).map(([, c]) => c).join("\n"));
  const mittel = im(/^@media\s*\(max-width:1020px\)$/) || bureau;
  if (ort === "couche") return mittel;
  return im(/^@media\s*\(max-width:820px\)$/) || mittel;
}
/** Évalue la valeur (var(--fs-sm), vw, min(), calc()) pour une largeur et un cran. */
function px(wert, vw, fsSm) {
  const js = wert.replace(/var\(--fs-sm\)/g, `${fsSm}px`).replace(/(\d+(?:\.\d+)?)vw/g, (_, n) => `${(Number(n) * vw) / 100}px`)
    .replace(/(\d+(?:\.\d+)?)px/g, "$1").replace(/\bcalc\(/g, "(").replace(/\bmin\(/g, "Math.min(").replace(/\bmax\(/g, "Math.max(");
  if (!/^[\d\s.+\-*/(),Mathminax]+$/.test(js)) throw new Error("valeur non lue : " + wert);
  return new Function(`return ${js}`)();
}
/** L'espacement des lettres que la cascade donne au bouton (styles.js « .side-ordnung-b », non repris par la refonte). */
let lsGemerkt = null;
function abstand() {
  if (lsGemerkt !== null) return lsGemerkt;
  let ls = 0;
  for (const m of HAUS_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!m[1].split(",").some((x) => /side-ordnung-b$/.test(x.trim()))) continue;
    const l = /letter-spacing:([\d.]+)px/.exec(m[2]); if (l) ls = Number(l[1]);
  }
  return (lsGemerkt = ls);
}
const breite = (t, f) => { ctx.font = `500 ${f}px InterBanc441`; return ctx.measureText(t).width + abstand() * t.length; };
const tiroir = (vw, v) => (vw <= 820 ? Math.min(0.86 * vw, parseFloat(v["--side-w-max"])) : Math.min(0.86 * vw, 344));

const TELEFON = [280, 320, 360, 375, 390, 412, 430, 667, 740];   // portrait (≤ 820 px, marche Telefon)
const COUCHE = [844, 915];                                         // couché : sans marche Telefon (mesuré, 24 px au cran 200)

describe("441 · « Nach Nutzung ordnen » tient dans le tiroir à chaque cran", () => {
  it("① la règle existe et se lit", () => {
    const w = schriftRegel();
    expect(w, "font-size de " + SEL).toBeTruthy();
    expect(() => px(w, 375, 13)).not.toThrow();
  });
  it("② aucune coupure : téléphone portrait et couché, crans 80 à 200 (marge 2 % pour la graisse 500)", () => {
    const coupes = [];
    for (const [vw, ort, tel] of [...TELEFON.map((w) => [w, "tiroir", true]), ...COUCHE.map((w) => [w, "couche", false])]) for (const p of SCHRIFT_STUFEN) {
      const v = fsVariablen(p, tel); const f = px(schriftRegel(ort), vw, parseFloat(v["--fs-sm"]));
      // Portrait (ce qu'on règle) : prudent, ☐ compté à 1em et 2 % de marge. Couché (qu'on ne touche pas) : le signe
      // mesuré et sans marge, comme le navigateur (chef-preuves, 844/200 : scrollWidth 263 = clientWidth 263).
      const signe = tel ? f : (ctx.font = `500 ${f}px InterBanc441`, ctx.measureText("☐").width);
      const frei = tiroir(vw, v) - 28 - 20 - 10 - signe;
      const t = breite(TEXT, f) * (tel ? 1.02 : 1);
      if (t > frei) coupes.push(`${vw} px · cran ${p} : ${t.toFixed(0)} px pour ${frei.toFixed(0)}`);
    }
    expect(coupes, coupes.join("\n")).toEqual([]);
  });
  it("③ le libellé suit encore le cran (il n'est pas figé) et le bureau ne change pas", () => {
    const vT = fsVariablen(200, true), vB = fsVariablen(200, false);
    expect(px(schriftRegel(), 412, parseFloat(vT["--fs-sm"]))).toBeGreaterThan(20);
    expect(schriftRegel("bureau")).toBe("var(--fs-sm)");
    expect(px(schriftRegel("bureau"), 1440, parseFloat(vB["--fs-sm"]))).toBe(parseFloat(vB["--fs-sm"]));
    expect(px(schriftRegel(), 375, parseFloat(fsVariablen(100, true)["--fs-sm"]))).toBe(13);
  });
  it("⑤ couché (844–915 px) : la taille reste var(--fs-sm) à chaque cran — le correctif ne touche que ce qu'il répare", () => {
    for (const vw of COUCHE) for (const p of SCHRIFT_STUFEN) {
      const fs = parseFloat(fsVariablen(p, false)["--fs-sm"]);
      expect(px(schriftRegel("couche"), vw, fs), `${vw} px · cran ${p}`).toBe(fs);
    }
  });
  it("④ aucune autre règle ne reprend la taille : seule la base « .side-ordnung-b » (plus faible) et celle de la refonte, sans !important", () => {
    const sels = [];
    for (const m of HAUS_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/font-size/.test(m[2])) continue;
      for (const x of m[1].replace(/\/\*[\s\S]*?\*\//g, "").split(",").map((y) => y.trim()).filter((y) => /side-ordnung-b/.test(y))) sels.push(x + (/font-size:[^;]*!important/.test(m[2]) ? " !important" : ""));
    }
    expect([...new Set(sels)].sort()).toEqual([".side-ordnung-b", SEL].sort());
    expect(abstand(), "espacement lu").toBeGreaterThan(0);
  });
});
