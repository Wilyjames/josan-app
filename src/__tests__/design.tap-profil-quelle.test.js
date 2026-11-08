// C.rel-css C1 (B.c1-h, 08.11) — garde de SOURCE (vitest) des cibles tactiles du Profil. Le vrai banc est le script navigateur
// scripts/css-mobil/ma-c1-tap.mjs ; ici, sans navigateur : (1) sous 390 px la grille Verfügbarkeit passe en 4 colonnes et chaque semaine
// rouvre une ligne (nth-child(7n+1)) ; (2) les boutons « Schrift kleiner / größer » prennent le jeton --mx-ziel en largeur ET hauteur
// et leur segment porte la classe .mx-prof-segf. Mutants : règle retirée, jeton remplacé par 34 px → ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { PROFIL_STIL } from "../modules/ma-profil/profilStil.js";

const eng = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");
export const gitter43 = (sheet) => /@media\(max-width:389px\)\{[^@]*?\.mx-vgrid\{[^}]*grid-template-columns:repeat\(4,minmax\(0,1fr\)\)[^}]*\}[^@]*?\.mx-vgrid>\.mx-vd:nth-child\(7n\+1\)\{grid-column-start:1\}\}/.test(eng(sheet));
export const schriftZiel = (sheet) => /\.mx-seg\.mx-prof-segf\{[^}]*gap:var\(--sp-1\)[^}]*\}/.test(eng(sheet))
  && /\.mx-seg\.mx-prof-segfbutton\{[^}]*min-width:var\(--mx-ziel\)[^}]*min-height:var\(--mx-ziel\)[^}]*\}/.test(eng(sheet));   // eng() retire les espaces : « segf button » devient « segfbutton »
export const segKlasse = (jsx) => /<span className="mx-seg mx-prof-segf">\s*<button aria-label=\{tt\("Schrift kleiner"\)\}/.test(jsx);

// Charte premium (A l34o) : boutons, segments et liens du Profil à --mx-ziel de haut à toutes les largeurs (le bureau les laissait à 38 / 31 / 21 px).
export const hoehe44 = (sheet) => /\.mx-prof-page:is\(\.mx-btn,\.mx-segbutton\)\{min-height:var\(--mx-ziel\)\}/.test(eng(sheet))
  && /\.mx-prof-page\.mx-lnk\{[^}]*display:inline-flex[^}]*min-height:var\(--mx-ziel\)[^}]*\}/.test(eng(sheet));

// États (charte premium) : erreur (aria-invalid → anneau --st-gefahr, focus compris), désactivé (voile + curseur refusé) ; la page pose aria-invalid.
export const zustaende = (sheet) => { const e = eng(sheet);
  return /\[aria-invalid="true"\]\{box-shadow:inset000calc\(var\(--sp-1\)\*\.375\)var\(--st-gefahr\)\}/.test(e)
    && /\[aria-invalid="true"\]:focus\{box-shadow:inset000calc\(var\(--sp-1\)\/2\)var\(--st-gefahr\)\}/.test(e)
    && /:is\(\.mx-btn,\.mx-lnk,\.mx-file,\.mx-vd\):disabled[^{]*\{opacity:\.45;cursor:not-allowed\}/.test(e)
    && /\.mx-fld:is\(input,textarea\):disabled\{opacity:\.6;cursor:not-allowed\}/.test(e); };
export const markiert = (jsx) => ["nwN", "pw1", "pw2", "untTx"].every((id) => jsx.includes(`markBad("${id}")`) && jsx.includes(`klar("${id}")`) && new RegExp(`id="${id}"[^>]*aria-invalid=\\{bad\\.${id}`).test(jsx));

// Règle viewAs de A (08.11) : sous nurLesen une action impossible est ABSENTE — ni {...gesperrt}, ni disabled={nurLesen} ; les cases de Verfügbarkeit
// restent visibles en <div role="img"> sans onClick (calendrier lisible en vue empruntée).
export const absent = (jsx) => !/\{\.\.\.gesperrt\}|disabled=\{nurLesen\}|const gesperrt/.test(jsx) && (jsx.match(/\{!nurLesen && /g) || []).length >= 10
  && /nurLesen\s*\? <div key=\{iso\} className=\{"mx-vd " \+ c\} role="img"/.test(jsx) && !/<div key=\{iso\}[^>]*(onClick|tabIndex)/.test(jsx);

const JSX = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ma-profil/ProfilMaquette.jsx"), "utf8");

describe("Profil · cibles tactiles (source)", () => {
  it("Verfügbarkeit : sous 390 px, 4 colonnes et nth-child(7n+1) ouvre une ligne", () => {
    expect(gitter43(PROFIL_STIL)).toBe(true);
  });
  it("mutants : règle retirée, 4 colonnes → 7, nth-child retiré, borne montée → ROUGE", () => {
    const i = PROFIL_STIL.indexOf("@media (max-width:389px)");
    expect(i).toBeGreaterThan(-1);
    const j = PROFIL_STIL.indexOf("\n}\n", i) + 3;
    expect(gitter43(PROFIL_STIL.slice(0, i) + PROFIL_STIL.slice(j))).toBe(false);
    expect(gitter43(PROFIL_STIL.replace("repeat(4,minmax(0,1fr));gap:var(--sp-1)", "repeat(7,minmax(0,1fr));gap:var(--sp-1)"))).toBe(false);
    expect(gitter43(PROFIL_STIL.replace(":nth-child(7n+1){grid-column-start:1}", "{}"))).toBe(false);
    expect(gitter43(PROFIL_STIL.replace("(max-width:389px)", "(max-width:339px)"))).toBe(false);
  });
  it("Schrift kleiner/größer : --mx-ziel en largeur ET hauteur, écart par jeton, classe posée", () => {
    expect(schriftZiel(PROFIL_STIL)).toBe(true);
    expect(segKlasse(JSX)).toBe(true);
  });
  it("mutants : 34 px, hauteur seule, classe retirée → ROUGE", () => {
    expect(schriftZiel(PROFIL_STIL.replace("min-width:var(--mx-ziel);min-height:var(--mx-ziel)", "min-width:34px;min-height:34px"))).toBe(false);
    expect(schriftZiel(PROFIL_STIL.replace("min-width:var(--mx-ziel);", ""))).toBe(false);
    expect(schriftZiel(PROFIL_STIL.replace("gap:var(--sp-1)}\n.maapp .mx-prof-page .mx-seg.mx-prof-segf button", "}\n.maapp .mx-prof-page .mx-seg.mx-prof-segf button"))).toBe(false);
    expect(segKlasse(JSX.replace('<span className="mx-seg mx-prof-segf">', '<span className="mx-seg">'))).toBe(false);
  });
  it("charte : boutons, segments et liens à --mx-ziel de haut ; mutants (règle retirée, 38 px) ROUGES", () => {
    expect(hoehe44(PROFIL_STIL)).toBe(true);
    expect(hoehe44(PROFIL_STIL.replace(".mx-prof-page :is(.mx-btn,.mx-seg button){min-height:var(--mx-ziel)}", ""))).toBe(false);
    expect(hoehe44(PROFIL_STIL.replace(".mx-lnk{display:inline-flex;align-items:center;min-height:var(--mx-ziel)}", ".mx-lnk{display:inline-flex;align-items:center;min-height:21px}"))).toBe(false);
  });
  it("états erreur et désactivé : feuille + aria-invalid posé ; mutants ROUGES", () => {
    expect(zustaende(PROFIL_STIL)).toBe(true);
    expect(markiert(JSX)).toBe(true);
    expect(zustaende(PROFIL_STIL.replace("var(--st-gefahr)}\n.maapp .mx-prof-page .mx-fld :is(input,textarea)[aria-invalid=\"true\"]:focus", "var(--linie)}\n.maapp .mx-prof-page .mx-fld :is(input,textarea)[aria-invalid=\"true\"]:focus"))).toBe(false);
    expect(zustaende(PROFIL_STIL.replace("{opacity:.45;cursor:not-allowed}", "{cursor:not-allowed}"))).toBe(false);
    expect(zustaende(PROFIL_STIL.replace("{opacity:.6;cursor:not-allowed}\n.maapp .mx-prof-page .mx-fld .mx-prof-dat", "{cursor:not-allowed}\n.maapp .mx-prof-page .mx-fld .mx-prof-dat"))).toBe(false);
    expect(markiert(JSX.replace('markBad("nwN")', "void 0"))).toBe(false);
    expect(markiert(JSX.replace('aria-invalid={bad.pw2 ? "true" : undefined}', ""))).toBe(false);
  });
  it("viewAs : actions absentes, calendrier en affichage seul ; mutants (disabled remis, onClick sur la case) ROUGES", () => {
    expect(absent(JSX)).toBe(true);
    expect(absent(JSX.replace("{!nurLesen && <button className=\"mx-btn line sm2\" onClick={saveStart}>", "<button className=\"mx-btn line sm2\" disabled={nurLesen} onClick={saveStart}>"))).toBe(false);
    expect(absent(JSX + "\n<button {...gesperrt} />")).toBe(false);
    expect(absent(JSX.replace('role="img" aria-label', 'onClick={() => cycVerf(iso)} role="img" aria-label'))).toBe(false);
    expect(absent(JSX.replace(/nurLesen\s*\? <div key=\{iso\}/, "false ? <div key={iso}"))).toBe(false);
  });
});
