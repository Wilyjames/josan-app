// ============================================================
//  WORTLAUT 512 (08.10.2026, 16 h 25) : « regarde les erreur c est a
//  corriger....il ya bcp d erreur comme ca dans l application » (le propriétaire,
//  CEO). Capture 1 : le Wochenplan, la liste des semaines ouverte, ses lignes
//  dans une colonne de quelques pixels, les caracteres empiles. Capture 2
//  (16 h 35) : la modale Sollbesetzung, « Funktion hinzufügen », chaque
//  ligne une carte de 60 px, « 175 · SA W » sur deux lignes, la feuille
//  coupee par le bord de la modale.
//
//  CE QUE LA MESURE A DIT (docs/AUTOPILOT/LISTEN-512/revue-avant.json, le
//  socle avec 511, bureau 1280 x 900 et telephone 390 x 844) : la feuille
//  prenait la largeur du BOUTON et rien d autre. Un bouton de 58 px dans une
//  cellule de la paie (Lohnsteuerklasse) rendait une feuille de 58 px pour
//  un texte qui en demande 302 : six lignes repliees, 140 px de haut
//  chacune ; la Funktion de l Auditmappe, 72 px pour 135 ; et en production
//  (sans 511), la feuille vivait encore dans la barre .wp, dont la regle
//  « .wp button{width:34px;height:36px} » ecrasait chaque ligne a 34 px :
//  exactement la capture 1.
//
//  CE QUE CE BANC TIENT : la LOI DE LARGEUR (blattBreite) avec ses trois
//  bornes, la loi de position qui s en sert (blattLage avec la fenetre), et
//  les regles qui font exister le remede dans la feuille (nowrap et ellipse
//  sur la ligne, 36 px au bureau, 44 au telephone, le tiroir du telephone
//  garde sa pleine largeur). Le pixel se mesure au navigateur
//  (scripts/handbuch/wortlaut-512-listen-revue.mjs).
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { blattBreite, blattLage, BLATT_RAND, ZEILE_ZUGABE } from "../josanWahlOptionen.js";

const knopf = (left, width, top = 300, hoehe = 44) => ({ top, bottom: top + hoehe, left, width });

describe("UNIT · blattBreite, la loi de largeur et ses trois bornes (512)", () => {
  it("le cas de la capture : un bouton de 300 px dans un conteneur de 40 px rend une feuille d au moins 300 px", () => {
    // Le conteneur n entre pas dans la loi : seuls le bouton, le contenu et la fenetre comptent.
    expect(blattBreite(300, 100, 1280)).toBe(300);
  });
  it("le contenu plus large que le bouton elargit la feuille : la Lohnsteuerklasse, bouton 58 px, texte 302 px", () => {
    expect(blattBreite(58, 302, 1280)).toBe(302 + ZEILE_ZUGABE);
    expect(blattBreite(58, 302, 1280)).toBeGreaterThan(58);
  });
  it("la fenetre borne : jamais plus que sa largeur moins 16 px de chaque cote", () => {
    expect(blattBreite(300, 2000, 1280)).toBe(1280 - 2 * BLATT_RAND);
    expect(blattBreite(300, 2000, 800)).toBe(800 - 2 * BLATT_RAND);
    expect(BLATT_RAND).toBe(16);
  });
  it("temoin negatif : sans contenu ni bouton, zero, jamais NaN", () => {
    expect(blattBreite(0, 0, 1280)).toBe(0);
    expect(blattBreite(undefined, undefined, 1280)).toBe(0);
  });
});

describe("UNIT · blattLage avec la fenetre : la feuille suit son bouton et se decale a gauche devant le bord droit", () => {
  it("de la place a droite : la feuille garde le bord gauche du bouton et sa largeur mesuree", () => {
    const l = blattLage(knopf(165, 310), 900, false, { breite: 1280, inhalt: 180 });
    expect(l.left).toBe(165);
    expect(l.width).toBe(310);
  });
  it("la feuille depasserait le bord droit : elle se decale a gauche, a 16 px du bord", () => {
    const l = blattLage(knopf(1100, 120), 900, false, { breite: 1280, inhalt: 300 });
    expect(l.width).toBe(300 + ZEILE_ZUGABE);
    expect(l.left + l.width).toBe(1280 - BLATT_RAND);
  });
  it("plus large que la fenetre : la feuille prend la fenetre moins les marges, posee a 16 px", () => {
    const l = blattLage(knopf(500, 200), 900, false, { breite: 1280, inhalt: 3000 });
    expect(l.width).toBe(1280 - 2 * BLATT_RAND);
    expect(l.left).toBe(BLATT_RAND);
  });
  it("sans la fenetre (les appelants de 511), la largeur du bouton, comme avant", () => {
    expect(blattLage(knopf(399, 719, 572), 900, false)).toEqual({ left: 399, width: 719, maxHeight: 900 - 616 - 8, top: 620 });
  });
  it("temoin negatif : au telephone, rien a poser, le tiroir du bas garde sa pleine largeur", () => {
    expect(blattLage(knopf(10, 300), 844, true, { breite: 390, inhalt: 500 })).toBeNull();
  });
});

describe("SOURCE · le remede existe la ou le defaut vivait", () => {
  const comp = fs.readFileSync(new URL("../JosanWahl.jsx", import.meta.url), "utf8");
  const css = fs.readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
  it("le composant mesure la ligne la plus longue (canvas) et la donne a la loi avec la largeur de la fenetre", () => {
    expect(comp).toMatch(/measureText\(/);
    expect(comp).toMatch(/breite: window\.innerWidth/);
    expect(comp).toMatch(/inhalt: inhaltBreite\(\)/);
  });
  it("une ligne ne se replie plus : nowrap et ellipse sur le texte, et la ligne dit son texte entier (title)", () => {
    expect(css).toMatch(/\.jw-zeile-t\{[^}]*white-space:nowrap[^}]*text-overflow:ellipsis/);
    expect(css).not.toMatch(/\.jw-zeile-t\{[^}]*overflow-wrap:break-word/);
    expect(comp).toMatch(/title=\{o\.gesperrt \? tt\("Gesperrt"\) : o\.text\}/);
  });
  it("36 px la ligne au bureau, 44 au telephone, et un seul ecrivain par valeur", () => {
    expect(css).toMatch(/\.jw-zeile\{[^}]*min-height:36px/);
    expect(css).not.toMatch(/\.jw-zeile\{display:flex[^}]*min-height:44px/);
    const bloc = css.slice(css.indexOf("WORTLAUT 512"), css.indexOf("fin WORTLAUT 512"));
    expect(bloc).toMatch(/@media \(max-width:560px\), \(hover:none\) and \(pointer:coarse\)\{\s*\.jw-zeile\{min-height:44px\}/);   // B1-r8 (66aa47c0bc, jeton A qh7r) : 44 px aussi au pointeur grossier
  });
  it("le tiroir du telephone garde sa pleine largeur : la regle 459 left:0;right:0 est intacte, et 512 n y touche pas", () => {
    expect(css).toMatch(/@media\(max-width:560px\)\{\s*\.jw-blatt\{position:fixed;top:auto;bottom:0;left:0;right:0/);
    const bloc = css.slice(css.indexOf("WORTLAUT 512"), css.indexOf("fin WORTLAUT 512"));
    expect(bloc).not.toMatch(/\.jw-blatt\{/);
  });
  it("le bloc 512 est le dernier de styles.js, apres 511 ; aucune couleur, aucun accent grave, aucun !important", () => {
    expect(css.lastIndexOf("fin WORTLAUT 512")).toBeGreaterThan(css.lastIndexOf("fin WORTLAUT 511"));
    const bloc = css.slice(css.indexOf("WORTLAUT 512"), css.indexOf("fin WORTLAUT 512"));
    expect(bloc).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|!important|`/i);
  });
});
