// MA-C2, constats de beauté k4 (c1q, 08.11) : ① 0 champ date NATIF (mm/dd/yyyy) dans ma-einreichen — le DatumFeld de la maison (TT.MM.JJJJ) ;
// ② pas de flèche orpheline (sans libellé) entre « Krank von » et « Bis » ; ③ le voile de la feuille (Suche, Einreichen) par un jeton,
// plus dense en sombre. Chaque banc a son mutant (le défaut remis → ROUGE).
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { describe, it, expect } from "vitest";

const lire = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const dateiNamen = fs.readdirSync(path.resolve(process.cwd(), "src/modules/ma-einreichen")).filter((n) => n.endsWith(".jsx"));
const JSX = dateiNamen.map((n) => [n, lire("src/modules/ma-einreichen/" + n)]);
const KRANK = lire("src/modules/ma-einreichen/MaC2Einreichen.jsx");
const CSS = lire("src/modules/ma-einreichen/ma-c2-host.css");
const SUCHE = lire("src/modules/ma-suche/MaC2Suche.jsx");

const dunkel = (css) => /\[data-theme=dark\] \.maapp \.ma-c2-hote \.mx-sheet\{background:color-mix\(in srgb,var\(--tinte\) 7%,var\(--flaeche\)\)/.test(css);
const nativDatum = (src) => src.match(/<input\b[^>]*type=["']date["']/g) || [];
const waise = (src) => (src.match(/<span>\s*<svg\b[^>]*>\s*<path d="M14 9V5l7 7-7 7v-4\.1[^"]*"\s*\/>\s*<\/svg>\s*<\/span>/g) || []);
const schleier = (css) => /\.maapp \.ma-c2-hote \.mx-scrim\{background:color-mix\(in srgb,var\(--mx-nacht\) var\(--c2-scrim\),transparent\)\}/.test(css)
  && /\[data-theme=dark\] \.maapp \.ma-c2-hote\{--c2-scrim:(\d+)%\}/.test(css) && +css.match(/\[data-theme=dark\] \.maapp \.ma-c2-hote\{--c2-scrim:(\d+)%\}/)[1] > +css.match(/\.maapp \.ma-c2-hote\{--c2-scrim:(\d+)%\}/)[1];

describe("MA-C2 · beauté (k4 c1q)", () => {
  it("① 0 input type=date natif dans ma-einreichen ; les champs date passent par DatumFeld", () => {
    expect(JSX.flatMap(([n, s]) => nativDatum(s).map(() => n))).toEqual([]);
    expect(KRANK).toMatch(/<DatumFeld id="wf-von"/);
    expect(KRANK).toMatch(/<DatumFeld id="wf-bis"/);
  });
  it("① mutant : un <input type=\"date\"> remis → ROUGE", () => {
    expect(nativDatum(KRANK.replace(/<DatumFeld id="wf-von" className="mx-c2-dat" defaultValue="" [^/]*\/>/, '<input id="wf-von" type="date" defaultValue="" />'))).toHaveLength(1);
  });
  it("② plus de flèche orpheline entre « Krank von » et « Bis »", () => {
    expect(waise(KRANK)).toEqual([]);
  });
  it("② mutant : la flèche remise → ROUGE", () => {
    const ml = KRANK.replace('<DatumFeld id="wf-bis"', '<span><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11Z" /></svg></span><DatumFeld id="wf-bis"');
    expect(waise(ml)).toHaveLength(1);
  });
  it("③ voile présent : la Suche monte un .mx-scrim, le voile est un jeton, plus dense en sombre", () => {
    expect(SUCHE).toMatch(/className="mx-scrim on"/);
    expect(schleier(CSS)).toBe(true);
  });
  it("③ mutant : voile retiré (ou aussi léger en sombre) → ROUGE", () => {
    expect(schleier(CSS.replace(/\.maapp \.ma-c2-hote \.mx-scrim\{[^}]*\}/, ""))).toBe(false);
    expect(schleier(CSS.replace("--c2-scrim:72%", "--c2-scrim:38%"))).toBe(false);
  });
  it("③ surface sombre de la feuille : 7 % de --tinte dans --flaeche", () => {
    expect(dunkel(CSS)).toBe(true);
  });
  it("③ mutant : surface sombre retirée → ROUGE", () => {
    expect(dunkel(CSS.replace("background:color-mix(in srgb,var(--tinte) 7%,var(--flaeche));", ""))).toBe(false);
  });
});
