// ============================================================
//  04.09.2026 (ronde 5, mesureur ecran) — K-1843 (R07) et K-1844 (R10) :
//  LA CORRECTION POSEE PAR LA SESSION A 00 h 30 / 00 h 40 EXISTE-T-ELLE
//  VRAIMENT DANS LA CASCADE, SUR LES VRAIS ELEMENTS DU DOM ?
//
//  CE QUE CE BANC PROUVE, ET CE QU'IL NE PROUVE PAS. Un verdict rendu en
//  LISANT le code ne vaut rien (doctrine) — mais un banc qui PINCE la
//  regle CSS et la CROISE avec la structure JSX reelle (meme classe,
//  meme parente, meme selecteur) reproduit un fait mecanique verifiable
//  sans navigateur : « ce selecteur EXISTE-t-il et MATCHE-t-il la vraie
//  arborescence ? ». Ce que ce banc NE peut PAS prouver : le rendu
//  PIXEL (sticky qui glisse vraiment sous scroll, contraste WCAG calcule
//  sur les couleurs REELLEMENT peintes, breakpoint qui matche le vrai
//  viewport d'un vrai navigateur) — cela reste la charge de la sonde
//  a l'ecran (a9-r07-dokumente-matrix, a9-r10-durchfuehrung-oeil).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");

describe("K-1843 (R07) — la colonne des noms de la matrice Dokumente reste collante", () => {
  it("la regle .table-scroll .tbl td.b:first-child pose sticky + fond opaque (clair et sombre)", () => {
    expect(css).toMatch(
      /\.table-scroll \.tbl td\.b:first-child,\.table-scroll \.tbl th:first-child\{position:sticky;left:0;z-index:1;background:#fff\}/
    );
    expect(css).toMatch(
      /\[data-theme=dark\] \.table-scroll \.tbl td\.b:first-child,\[data-theme=dark\] \.table-scroll \.tbl th:first-child\{background:#1B222D\}/
    );
  });

  it("la matrice « Alle Mitarbeiter × Dokumenttypen » vit bien dans .table-scroll > table.tbl, et sa premiere cellule de ligne porte bien className=\"b\" en premier enfant du <tr>", () => {
    const jsx = lire("modules/verwaltung/components/VerwaltungBereich.jsx");
    // 24.12.2026 : au téléphone, une personne = une carte (ts-karten, tbl-karten) ; au-dessus de 620 px, la même table
    // le cadre + le tableau, exactement les classes visees par le selecteur
    expect(jsx).toMatch(/<div className="table-scroll ts-karten"[^>]*>\s*<table className="tbl tbl-karten vw-tbl"><thead><tr>\s*<th>\{tt\("Mitarbeiter"\)\}<\/th>\s*\{vw\.dokumentTypen/);
    // le <tr> de chaque ligne Mitarbeiter : SON PREMIER ENFANT est le td.b
    // (aucune balise avant lui dans le <tr> — sinon td.b ne serait plus
    // :first-child et le selecteur ne matcherait rien).
    const trIdx = jsx.indexOf("<tr key={ma.id}");
    expect(trIdx).toBeGreaterThan(-1);
    // le premier « <td » ou « <th » rencontre APRES l'ouverture du <tr> —
    // s'il en existait un avant td.b, td.b ne serait plus :first-child et
    // le selecteur CSS ne matcherait rien.
    const premierTd = jsx.slice(trIdx).match(/<t[dh][ >]/);
    expect(premierTd).not.toBeNull();
    const debut = trIdx + premierTd.index;
    expect(jsx.slice(debut, debut + 40)).toMatch(/^<td className="b"[ >]/);
  });
});

describe("K-1844 (R10) — les cibles Anwesend/Abwesend et Ist von/bis tiennent 44px au telephone", () => {
  it("la regle .anw est posee a min-height:44px dans une media query qui couvre 390px (breakpoint <=900px)", () => {
    const m = css.match(/@media\(max-width:(\d+)px\)\{\s*\.anw\{[^}]*min-height:44px/);
    expect(m, "aucune media query .anw{min-height:44px} trouvee").not.toBeNull();
    expect(Number(m[1])).toBeGreaterThanOrEqual(390);
  });

  it("la regle .pkx-ist .inp.mini est posee a min-height:44px dans une media query qui couvre 390px", () => {
    const m = css.match(/@media\(max-width:(\d+)px\)\{[\s\S]{0,400}?\.pkx-ist \.inp\.mini\{[^}]*min-height:44px/);
    expect(m, "aucune media query .pkx-ist .inp.mini{min-height:44px} trouvee").not.toBeNull();
    expect(Number(m[1])).toBeGreaterThanOrEqual(390);
  });

  it("PraesenzKontrolle.jsx rend bien <button className=\"anw...\"> et <input className=\"inp mini\"> sous <span className=\"pkx-ist\">, exactement les classes visees", () => {
    const jsx = lire("modules/durchfuehrung/components/PraesenzKontrolle.jsx");
    // 04.09 (ronde des audits) : un commentaire JSX de trois lignes vit entre les deux — la fenetre s elargit, la classe reste.
    expect(jsx).toMatch(/<span className="pkx-ist">[\s\S]{0,1200}?<input className="inp mini"/);
    expect(jsx).toMatch(/<button key=\{s\} className=\{"anw" \+/);
  });
});
