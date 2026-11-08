// C.rel-css C2 (B.c1-h, 08.11) — garde de SOURCE (vitest) des feuilles Einreichen ; le vrai banc est le script navigateur
// scripts/css-mobil/ma-c2-tap.mjs. (1) croix Schließen à --mx-ziel en largeur ET hauteur ; (2) tuiles « Häufig » : 2 colonnes, 4 dès 1024 px
// (palette), hyphens:manual + coupure douce dans « Leistungs­nachweis » ; (3) libellés de la palette : « Krank von », « Bis (voraussichtlich) ».
// Mutants : 34 px, 2 colonnes au bureau, coupure douce retirée, libellé « Ab » → ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import process from "node:process";
import path from "node:path";

const lies = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
const CSS = lies("src/modules/ma-einreichen/ma-c2-host.css"), JSX = lies("src/modules/ma-einreichen/MaC2Einreichen.jsx");
const eng = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");
export const kreuz = (css) => /\.mx-sh-h\.mx-x\{[^}]*width:var\(--mx-ziel\)[^}]*height:var\(--mx-ziel\)[^}]*\}/.test(eng(css));
export const kacheln = (css) => /\.mx-qt\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/.test(eng(css))
  && /@media\(min-width:1024px\)\{[^}]*\.mx-qt\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)\}\}/.test(eng(css)) && /\.mx-qtbuttonb\{hyphens:manual\}/.test(eng(css));
export const wort = (jsx) => jsx.includes("<b>Leistungs&shy;nachweis</b>");
export const labels = (jsx) => /Krank von\s*<i>\*<\/i>/.test(jsx) && jsx.includes("<span>Bis (voraussichtlich)</span>");

// Règle viewAs de A (C czob / k4 u2hb) : sous nurLesen une action impossible est ABSENTE, pas « disabled ». Plus aucun disabled={nurLesen} dans
// ma-einreichen ; les 10 tuiles/lignes de C2Menu et la liste de C2ProblemWahl sont gardées par {!nurLesen && …}.
const SPERR = ["src/modules/ma-einreichen/MaC2Einreichen.jsx", "src/modules/ma-einreichen/MaC2ProblemWahl.jsx"].map(lies);
export const abwesend = (srcs) => srcs.every((s) => !/disabled=\{nurLesen\}/.test(s)) && (srcs[0].match(/\{!nurLesen && <button/g) || []).length === 10 && /\{!nurLesen && PROBLEM_KATEGORIEN\.map\(/.test(srcs[1]);

const KOPF = lies("src/modules/chat/components/MaEinreichen.jsx");
export const kopfAbwesend = (jsx) => !/disabled=\{nurLesen\}/.test(jsx) && /\{!nurLesen && <button type="button" className="btn-prim" data-anker="ma-einreichen"/.test(jsx) && /!nurLesen && <button key=\{g\.id \+ e\.id\}/.test(jsx);

describe("Einreichen · cibles et libellés (source)", () => {
  it("croix Schließen à --mx-ziel ; mutant 34 px ROUGE", () => {
    expect(kreuz(CSS)).toBe(true);
    expect(kreuz(CSS.replace(".mx-x{width:var(--mx-ziel);height:var(--mx-ziel)}", ".mx-x{width:34px;height:34px}"))).toBe(false);
  });
  it("tuiles Häufig : 2 colonnes, 4 dès 1024 px, hyphens:manual ; mutants ROUGES", () => {
    expect(kacheln(CSS)).toBe(true);
    expect(kacheln(CSS.replace("@media (min-width:1024px){.maapp .ma-c2-hote .mx-qt{grid-template-columns:repeat(4,minmax(0,1fr))}}", ""))).toBe(false);   // 2 colonnes au bureau
    expect(kacheln(CSS.replace("b{hyphens:manual}", "b{hyphens:auto}"))).toBe(false);
  });
  it("coupure douce dans « Leistungsnachweis » ; mutant ROUGE", () => {
    expect(wort(JSX)).toBe(true);
    expect(wort(JSX.replace("Leistungs&shy;nachweis", "Leistungsnachweis"))).toBe(false);
  });
  it("libellés de la palette ; mutant « Ab » ROUGE", () => {
    expect(labels(JSX)).toBe(true);
    expect(labels(JSX.replace(/Krank von(\s*<i>)/, "Ab$1"))).toBe(false);
  });
  it("sous nurLesen les actions sont absentes ; mutants (disabled remis, garde retirée) ROUGES", () => {
    expect(abwesend(SPERR)).toBe(true);
    expect(abwesend([SPERR[0].replace("{!nurLesen && <button", "<button disabled={nurLesen}"), SPERR[1]])).toBe(false);
    expect(abwesend([SPERR[0], SPERR[1].replace("{!nurLesen && PROBLEM_KATEGORIEN.map(", "PROBLEM_KATEGORIEN.map(")])).toBe(false);
    expect(abwesend([SPERR[0], SPERR[1].replace("data-v={c.k}", "data-v={c.k} disabled={nurLesen}")])).toBe(false);
  });
  it("« ＋ Einreichen » et les cartes du EinreichenBlatt absents sous nurLesen ; mutants ROUGES", () => {
    expect(kopfAbwesend(KOPF)).toBe(true);
    expect(kopfAbwesend(KOPF.replace('{!nurLesen && <button type="button" className="btn-prim"', '<button type="button" disabled={nurLesen} className="btn-prim"'))).toBe(false);
    expect(kopfAbwesend(KOPF.replace("!nurLesen && <button key={g.id + e.id}", "<button key={g.id + e.id} disabled={nurLesen}"))).toBe(false);
  });
});
