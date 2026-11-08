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

// audit-knopf-ohne-grund (ordre de Wilfrid) : tout bouton « disabled={nurLesen} » dit pourquoi (Nur-Ansicht), motif de lib/roles.js (allemand).
const SPERR = ["src/modules/ma-einreichen/MaC2Einreichen.jsx", "src/modules/ma-einreichen/MaC2ProblemWahl.jsx"].map(lies);
export const sperrMotiv = (srcs) => srcs.every((s) => (s.match(/disabled=\{nurLesen\}/g) || []).length === (s.match(/disabled=\{nurLesen\} title=\{nurLesen \? MA_ANSICHT_SPERRWORT : undefined\}/g) || []).length && /import \{ MA_ANSICHT_SPERRWORT \} from "\.\.\/\.\.\/lib\/roles\.js"/.test(s));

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
  it("boutons nurLesen : chacun porte son title (Nur-Ansicht) ; mutant : un title retiré → ROUGE", () => {
    expect(SPERR[0].match(/disabled=\{nurLesen\}/g)).toHaveLength(10);
    expect(SPERR[1].match(/disabled=\{nurLesen\}/g)).toHaveLength(1);
    expect(sperrMotiv(SPERR)).toBe(true);
    const ohne = " title={nurLesen ? MA_ANSICHT_SPERRWORT : undefined}";
    expect(sperrMotiv([SPERR[0].replace(ohne, ""), SPERR[1]])).toBe(false);
    expect(sperrMotiv([SPERR[0], SPERR[1].replace(ohne, "")])).toBe(false);
  });
});
