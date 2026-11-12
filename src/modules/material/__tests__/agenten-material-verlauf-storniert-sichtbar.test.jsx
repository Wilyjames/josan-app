// ============================================================
//  06.09.2026 (02 h 50) · LE PROPRIÉTAIRE — « à Material › Verlauf il faut arranger
//  les écritures, et storniert ne se voit pas bien ».
//
//  CE QUE L'ÉCRAN FAISAIT : le journal des mouvements empilait dans UNE cellule
//  (« Zustand / Dokumentation ») l'état, la notiz, l'auteur et jusqu'à six
//  jetons à la suite, et « storniert » était un petit jeton en bout de cette
//  ligne qui court. Une Ausgabe annulée ressemblait, à deux mots près, à une
//  Ausgabe valide.
//
//  CE QUI TIENT DÉSORMAIS :
//   ① la ligne annulée DIT qu'elle l'est : `tr.storniert` — bande rouge,
//      article barré, texte en retrait (la même langue que `.mcard.storno`) ;
//   ② le jeton « storniert » (et « fehlgeschlagen ») vit dans la colonne
//      AKTION, à côté du geste qu'il annule — plus en bout de documentation ;
//   ③ la colonne Dokumentation s'ordonne : état + notiz, auteur, jetons —
//      trois lignes, un espacement régulier, plus de marges en ligne.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ici = dirname(fileURLToPath(import.meta.url));
const JSX = readFileSync(join(ici, "..", "components", "MaterialVerfolgung.jsx"), "utf8");
const CSS = readFileSync(join(ici, "..", "..", "..", "styles.js"), "utf8");
const regle = (sel) => {
  const m = CSS.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
  expect(m, `règle ${sel} absente de src/styles.js`).toBeTruthy();
  return m[1];
};

describe("① la ligne annulée dit qu'elle l'est", () => {
  it("la table du journal porte son nom et chaque ligne son état", () => {
    expect(JSX).toMatch(/className="[^"]*\bmv-journal\b[^"]*"/);
    expect(JSX).toMatch(/<tr key=\{b\.id\} className=\{\[b\.storniert \? "storniert" : "", b\.fehlgeschlagen \? "fehlgeschlagen" : ""\]/);
  });
  it("bande rouge, article barré, texte en retrait — la langue de .mcard.storno", () => {
    expect(regle(".mv-journal tr.storniert td:first-child")).toMatch(/inset 4px 0 0/);
    expect(regle(".mv-journal tr.storniert td.b")).toContain("line-through");
    expect(regle(".mv-journal tr.storniert td")).toMatch(/color:/);
  });
  it("une Ausgabe échouée est marquée aussi, en ambre", () => {
    expect(regle(".mv-journal tr.fehlgeschlagen td:first-child")).toMatch(/inset 4px 0 0/);
  });
});

describe("② le jeton vit dans la colonne Aktion, à côté du geste", () => {
  it("storniert et fehlgeschlagen suivent immédiatement le libellé du geste", () => {
    const i = JSX.indexOf('"➡ " + tt("Ausgabe")}');
    expect(i, "cellule Aktion introuvable").toBeGreaterThan(0);
    const bloc = JSX.slice(i, JSX.indexOf("</td>", i) + 5);
    expect(bloc).toMatch(/className="wchip red mv-storno"[^>]*>\{tt\("storniert"\)\}/);
    expect(bloc).toMatch(/className="wchip amber mv-fehl"[^>]*>\{tt\("fehlgeschlagen"\)\}/);
    // le motif et l'auteur du Storno restent lisibles au survol
    expect(bloc).toMatch(/title=\{\(b\.storniertGrund\|\|""\)/);
  });
  it("le jeton storniert est plein — rouge sur blanc, pas rouge pâle sur rose", () => {
    // la feuille est un gabarit : la couleur y est écrite `${C.red}` (le jeton de la maison) — on lit la ligne entière,
    // parce que l'accolade du jeton fermerait trop tôt l'extraction de `regle()`
    const ligne = CSS.match(/\.mv-journal \.mv-storno\{[^\n]*/);
    expect(ligne, "règle .mv-journal .mv-storno absente").toBeTruthy();
    expect(ligne[0]).toMatch(/background:\$\{C\.red\}/);
    expect(ligne[0]).toContain("color:#fff");
  });
  it("il ne traîne plus en bout de la colonne Dokumentation", () => {
    const iDoku = JSX.indexOf('data-l={tt("Zustand / Dokumentation")}');
    const doku = JSX.slice(iDoku, JSX.indexOf("</td>", iDoku));
    expect(doku).not.toMatch(/\{tt\("storniert"\)\}/);
    expect(doku).not.toMatch(/\{tt\("fehlgeschlagen"\)\}/);
  });
});

describe("③ la colonne Dokumentation s'ordonne", () => {
  it("état + notiz, auteur, jetons — trois lignes nommées", () => {
    const iDoku = JSX.indexOf('data-l={tt("Zustand / Dokumentation")}');
    const doku = JSX.slice(iDoku, JSX.indexOf("</td>", iDoku));
    expect(doku).toMatch(/<div className="mv-doku">/);
    expect(doku).toMatch(/<div className="mv-doku-meta">\{tt\("erfasst von"\)\}/);
    expect(doku).toMatch(/<div className="mv-doku-chips">/);
  });
  it("les jetons s'espacent par la grille, plus par des marges en ligne", () => {
    expect(regle(".mv-journal .mv-doku-chips")).toContain("gap:4px");
    expect(regle(".mv-journal .mv-doku-chips .wchip")).toContain("margin-left:0");
    expect(regle(".mv-journal .mv-doku")).toContain("flex-direction:column");
  });
  it("le thème sombre garde le retrait lisible", () => {
    expect(CSS).toMatch(/\[data-theme=dark\] \.mv-journal tr\.storniert td\{/);
  });
});
