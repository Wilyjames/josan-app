// ============================================================
//  06.10.2026 · L ECRAN LARGE DU BUREAU (21:9, 2560 x 1080).
//
//  le propriétaire : « rends l application responsive pour cet ecran ci que l on
//  utilise au travail », photo de l etiquette a l appui — un LG 34WR50QK-B,
//  34 pouces, 2560 x 1080.
//
//  CE QUE CE BANC PEUT PROUVER, ET CE QU IL NE PEUT PAS. Il resout la
//  CASCADE hors ligne (_kaskade.js) : pour un element decrit par sa chaine
//  d ancetres, a une largeur de fenetre donnee, il rend la valeur gagnante
//  d une propriete et le selecteur qui l a emportee. Il ne rend rien, il ne
//  mesure aucun pixel a l ecran. Les CHIFFRES de la journee — 910 px de
//  vide a droite avant, 54 apres, la page des Leistungsnachweise passee de
//  4 379 a 3 890 px de haut — ont ete pris au navigateur, a 2560 x 950, et
//  sont ecrits dans les deux blocs de styles.js qu ils ont motives. Ici on
//  garde la REGLE, pour que personne ne la defasse sans le voir.
//
//  LA GARDE QUI COMPTE LE PLUS EST CELLE DE L IMPRESSION. Le bloc
//  @media print pose max-width:none sur .content, et il est ecrit AVANT :
//  une regle large ecrite sans « screen and » le supplanterait, et chaque
//  feuille sortie de l application serait coupee a la largeur d un ecran
//  qu une imprimante n a pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const R = resolveur(css);

const HTML = { tag: "html", classes: [], attrs: {} };
const el = (classes, tag = "div") => ({ tag, classes, attrs: {} });
/** La coquille reelle : html > .shell > .main > .content > … */
const pile = (...suite) => [HTML, el(["shell"]), el(["main"]), el(["content"]), ...suite];
const INHALT = [HTML, el(["shell"]), el(["main"]), el(["content"])];

const messen = (breite, stapel = INHALT, ctx = {}) =>
  R.rechnen(stapel, { breite, thema: "hell", media: "screen", ...ctx });

// Les largeurs qui comptent : le telephone, l ordinateur de bureau ordinaire,
// la limite basse de chaque palier, et l ecran du travail.
describe("la colonne de contenu suit la largeur de la fenetre", () => {
  it("a 1440 px et en dessous, RIEN ne bouge — le plafond reste celui d avant", () => {
    expect(R.px(messen(1440), "max-width")).toBe(1440);
    expect(R.px(messen(1440), "padding-left")).toBe(26);
    expect(R.px(messen(1499), "max-width")).toBe(1440);
  });

  it("les trois paliers montent le plafond et ouvrent la gouttiere", () => {
    expect(R.px(messen(1500), "max-width")).toBe(1800);
    expect(R.px(messen(1500), "padding-left")).toBe(30);
    expect(R.px(messen(1900), "max-width")).toBe(2160);
    expect(R.px(messen(1900), "padding-left")).toBe(36);
    expect(R.px(messen(2560), "max-width")).toBe(2560);
    expect(R.px(messen(2560), "padding-left")).toBe(44);
    expect(R.px(messen(2560), "padding-right")).toBe(44);
  });

  it("l entete porte la MEME gouttiere que le contenu, sinon le titre pend", () => {
    const barre = (breite) => messen(breite, [HTML, el(["shell"]), el(["main"]), el(["mainbar"])]);
    for (const b of [1500, 1900, 2560]) {
      expect(R.px(barre(b), "padding-left")).toBe(R.px(messen(b), "padding-left"));
      expect(R.px(barre(b), "padding-right")).toBe(R.px(messen(b), "padding-right"));
    }
  });

  it("le contenu se centre quand le plafond mord pour de bon (32:9)", () => {
    expect(R.wert(messen(5120), "margin-left")).toBe("auto");
    expect(R.wert(messen(5120), "margin-right")).toBe("auto");
  });

  it("A L IMPRESSION, le plafond disparait — une feuille n a pas de fenetre", () => {
    const m = messen(2560, INHALT, { media: "print" });
    expect(R.wert(m, "max-width")).toBe("none");
    expect(R.durch(m, "max-width")).toBe(".content");
  });
});

describe("la liste de la maison se met en colonnes sur l ecran large", () => {
  const liste = (breite) => messen(breite, pile(el(["sec"]), el(["sec-b"]), el(["kf-liste"])));

  it("sous 1900 px elle reste la colonne qu elle a toujours ete", () => {
    expect(R.wert(liste(1440), "display")).toBe("flex");
    expect(R.wert(liste(1899), "display")).toBe("flex");
    expect(R.wert(liste(1899), "flex-direction")).toBe("column");
  });

  it("a partir de 1900 px elle devient une grille qui s adapte seule", () => {
    expect(R.wert(liste(1900), "display")).toBe("grid");
    expect(R.wert(liste(2560), "display")).toBe("grid");
    // auto-fit, et pas auto-fill : une liste d UN element garde toute la
    // largeur au lieu de se tasser dans un tiers de rangee.
    expect(R.wert(liste(2560), "grid-template-columns")).toMatch(/repeat\(auto-fit,minmax\(\d+px,1fr\)\)/);
    expect(R.wert(liste(2560), "align-items")).toBe("start");
  });

  it("ce qui n est pas une carte traverse la grille de bord a bord", () => {
    const sous = (classes) => messen(2560, pile(el(["sec"]), el(["sec-b"]), el(["kf-liste"]), el(classes)));
    expect(R.wert(sous(["hint"]), "grid-column")).toBe("1/-1");
    expect(R.wert(sous(["lbl"]), "grid-column")).toBe("1/-1");
    // Une carte, elle, prend sa cellule : la garde ne doit pas la happer.
    expect(R.wert(sous(["kf-item"]), "grid-column")).toBe(null);
  });
});

describe("les deux blocs sont ecrits pour l ecran SEUL", () => {
  it("aucune des trois media du jour n est ecrite sans « screen and »", () => {
    for (const seuil of [1500, 1900, 2400]) {
      const sans = new RegExp(`@media\\s*\\(min-width:${seuil}px\\)`);
      const avec = new RegExp(`@media screen and \\(min-width:${seuil}px\\)`);
      expect(css, `le palier ${seuil} doit viser l ecran`).toMatch(avec);
      expect(css, `le palier ${seuil} ne doit pas viser aussi le papier`).not.toMatch(sans);
    }
  });

  it("TEMOIN POSITIF du resolveur : il sait voir une media min-width tomber", () => {
    // Sans ce temoin, les quatre controles ci-dessus passeraient aussi bien
    // si `medienOk` ignorait min-width et laissait TOUT s appliquer.
    const essai = resolveur(".zz{color:red}@media screen and (min-width:1900px){.zz{color:blue}}");
    const z = [{ tag: "div", classes: ["zz"], attrs: {} }];
    expect(essai.wert(essai.rechnen(z, { breite: 1899, media: "screen" }), "color")).toBe("red");
    expect(essai.wert(essai.rechnen(z, { breite: 1900, media: "screen" }), "color")).toBe("blue");
  });
});
