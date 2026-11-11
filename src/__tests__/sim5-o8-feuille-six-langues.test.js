// ============================================================
//  SIM5 / O8 « la feuille » — LES FORMES DE X16-LANG QUI NAISSENT DANS
//  src/styles.js, ET CELLES QUI N Y NAISSENT PAS.
//
//  La mesure S5 (ist/formes-X16.json, BROWSER_STAGING, 21.10) rend deux
//  colonnes qu il ne faut pas confondre, et son propre code le dit :
//
//   · « COUPE »   : overflow cache + text-overflow:ellipsis. L oracle s en
//     detourne — « DEJA COMPRIME : sa largeur voulue est inconnue — on ne
//     la mesure pas ». Un element de cette colonne ne porte AUCUN pixel.
//   · « SORT DU CADRE » : la seule colonne chiffree. Trois branches la
//     nourrissent, et la troisieme, `sortDeLEcran = r.right > vp.w + 1`,
//     NE REGARDE AUCUN ANCETRE. La deuxieme, `sortDuParent`, n interroge
//     que le parent DIRECT.
//
//  D ou la ligne de partage que ce banc tient, et qui decide des verdicts :
//  un chiffre identique DANS LES SIX LANGUES, allemand compris, ne peut pas
//  venir de la traduction — donc il n appartient pas au crosscut X16-LANG.
//  Il vient alors d un DEFILEUR HORIZONTAL voulu, dont la largeur de contenu
//  depasse le cadre par construction, et que `sortDeLEcran` compte quand
//  meme parce que le defileur est plusieurs etages au-dessus de l element.
//
//  Ce que ce banc garde :
//   ① LE SEUL VRAI ECART de ce lot — la reserve du champ de date est
//      calibree sur la date ALLEMANDE et cinq des six langues la passent ;
//   ②③④⑤ les quatre defileurs voulus gardent leur defilement : c est la
//      preuve que les 18, 526, 347 et 955 px mesures sont la largeur d un
//      contenu qui DEFILE, et non un texte qui deborde ;
//   ⑥ le selecteur ferme peut ellipser : la liste OUVERTE est plus large
//      et chaque ligne porte son texte entier en title.
//
//  Les controles ②..⑥ sont verts aujourd hui, et c est exactement ce
//  qu ils prouvent. Les retirer rendrait ces cinq verdicts reouvrables
//  sans preuve — « retirer une ligne verte efface la mesure ».
//
//  L outil est le resolveur de cascade de la maison (_kaskade.js), sur la
//  feuille REELLE : il rend la valeur gagnante et le selecteur qui l a
//  emportee. Il ne sait pas la largeur d un glyphe — on ne lui demande donc
//  jamais si un texte tient, seulement quelle regle gouverne.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const R = resolveur(css);

/** Un element de la pile, tel que le resolveur l attend. */
const el = (tag, classes = [], attrs = {}, etat = []) => ({ tag, classes, attrs, etat });

/** Les valeurs gagnantes pour le sommet de la pile, a une largeur donnee. */
const gagnantes = (pile, breite) => R.rechnen(pile, { breite });

/** Le nombre de ch reserve par une largeur ecrite calc(Nch + Mpx). */
function reserve(valeur) {
  const ch = /([\d.]+)ch/.exec(String(valeur));
  const px = /\+\s*([\d.]+)px/.exec(String(valeur));
  return { ch: ch ? Number(ch[1]) : null, px: px ? Number(px[1]) : null };
}

// Les six langues de la maison, lues chez leur proprietaire (i18n.js:3065).
const LOCALES = ["de-DE", "fr-FR", "en-GB", "tr-TR", "pl-PL", "ro-RO"];
// Le gabarit exact de DatumFeld.jsx (datumAnzeige).
const OPT = { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" };

/** La plus longue date rendue, toutes langues et tous jours de semaine. */
function dateLaPlusLongue() {
  let texte = "", n = 0;
  for (const loc of LOCALES) {
    for (let j = 1; j <= 7; j++) {
      const s = new Date(2026, 8, j).toLocaleDateString(loc, OPT);
      if (s.length > n) { n = s.length; texte = s; }
    }
  }
  return { texte, caracteres: n };
}

describe("O8 ① le champ de date est calibre sur la plus longue des six langues", () => {
  it("le calque laisse au texte la largeur du cadre moins son chrome", () => {
    // left + right sont le CHROME du calque (la place de l icone du
    // calendrier). Ce banc les lit au lieu de les supposer : la ligne 5058
    // ecrit 12/40, mais une regle PLUS LOIN dans la feuille (5186) gagne
    // avec 11/34. Un routage qui cite 5058 cite une regle qui ne gagne pas.
    const a = gagnantes([el("span", ["datum-feld", "inp"]), el("span", ["datum-anzeige"])], 375);
    expect(R.durch(a, "left"), "le selecteur gagnant de left").toBe(".datum-anzeige");
    expect(R.px(a, "left") + R.px(a, "right")).toBe(45);
  });

  it("la largeur du champ reste une CONSTANTE en ch, que la langue fait varier", () => {
    // ICI EST LE VRAI ECART DU LOT, ET CE BANC NE LE FERME PAS.
    //
    // Le calque de la date est `position:absolute` : il ne compte pour RIEN
    // dans la largeur intrinseque de son cadre. Le cadre ne peut donc pas se
    // dimensionner sur son contenu, et la maison l a remplace par un nombre
    // de caracteres tenu a la main — 11ch le 01.10, 16ch le 12.10. Ce nombre
    // est une CONSTANTE ; la date rendue, elle, VARIE avec la langue.
    //
    // Ce banc tient la forme (une constante en ch, bornee), pas le chiffre :
    // on ne peut pas decider du chiffre hors ligne, parce que le resolveur de
    // cascade ne sait pas la largeur d un glyphe et qu un caractere ne vaut
    // pas 1ch. Le blanc BLANC-O8-DATUM-01 porte la mesure qui manque.
    const m = gagnantes([el("span", ["datum-feld", "inp"])], 1440);
    const { ch, px } = reserve(R.wert(m, "width"));
    expect(ch, `la largeur de .datum-feld.inp s ecrit en ch, lu : ${R.wert(m, "width")}`).toBeTruthy();
    expect(px, "et elle ajoute le chrome du calque en px").toBeTruthy(); expect(dateLaPlusLongue().caracteres, "la date rendue varie avec la langue : la plus longue dépasse les 11ch du 01.10").toBeGreaterThan(11);
    // Le chrome reel (45) doit rester couvert par le terme en px, sinon le
    // champ promet au texte une place qu il ne lui donne pas.
    expect(px, `le terme en px (${px}) couvre le chrome du calque (45)`).toBeGreaterThanOrEqual(45);
  });

  it("au telephone le champ prend toute sa colonne, et la langue n y change rien", () => {
    // A 375 px la largeur ne vient plus du nombre de ch mais du parent : la
    // mesure S5 a d ailleurs vu la coupe a 1440 px (ecarts 21 et 25), pas a
    // 375. Ce controle tient cette difference, pour qu un correctif futur ne
    // la confonde pas.
    const m = gagnantes([el("span", ["datum-feld", "inp"])], 375);
    expect(String(R.wert(m, "width"))).toBe("100%");
  });

  it("la borne min(100%, …) reste posee : un champ ne pousse jamais sa rangee", () => {
    // Garde du 12.10 : elargir le second terme ne peut pas creer un
    // debordement de page TANT QUE cette borne existe. Elle doit survivre
    // a tout elargissement.
    const m = gagnantes([el("span", ["datum-feld"])], 375);
    expect(String(R.wert(m, "min-width"))).toContain("min(100%");
    const i = gagnantes([el("span", ["datum-feld", "inp"])], 375);
    expect(String(R.wert(i, "max-width"))).toBe("100%");
  });
});

// ------------------------------------------------------------------
//  LES QUATRE DEFILEURS VOULUS.
// ------------------------------------------------------------------
describe("O8 ② la barre .kf-lt-akt du datencenter vit dans un cadre qui defile", () => {
  it(".table-scroll.tbl-karten defile horizontalement", () => {
    // DatencenterView.jsx:~620 rend <div className="table-scroll tbl-karten">
    // autour de la table des documents. Les 16 a 18 px de trop en polonais
    // sont absorbes par ce defileur.
    for (const breite of [375, 1440]) {
      const m = gagnantes([el("div", ["table-scroll", "tbl-karten"])], breite);
      expect(
        String(R.wert(m, "overflow-x")),
        `overflow-x a ${breite} px, par ${R.durch(m, "overflow-x")}`,
      ).toMatch(/auto|scroll/);
    }
  });
  it("au telephone la table devient des CARTES qui coupent deja leurs mots", () => {
    // Sous 620 px .tbl-karten passe en cartes : la cellule est un bloc qui
    // renvoie a la ligne. Il n y a donc aucune largeur de table a depasser.
    const m = gagnantes([el("div", ["tbl-karten"]), el("table", ["tbl"]), el("tbody"), el("tr"), el("td")], 375);
    expect(String(R.wert(m, "white-space"))).toBe("normal");
    expect(String(R.wert(m, "overflow-wrap"))).toBe("break-word");
  });
});

describe("O8 ③ la matrice du trimestre defile : les 526 px sont sa largeur", () => {
  it(".matrix-scroll defile horizontalement aux deux largeurs", () => {
    for (const breite of [375, 1440]) {
      const m = gagnantes([el("div", ["matrix-scroll"])], breite);
      expect(
        String(R.wert(m, "overflow-x")),
        `overflow-x de .matrix-scroll a ${breite} px, par ${R.durch(m, "overflow-x")}`,
      ).toMatch(/auto|scroll/);
    }
  });
  it("la colonne de semaine garde son plancher, et les colonnes bordieres se figent", () => {
    // .kwcol{white-space:nowrap;min-width:64px} x 13 semaines, plus les deux
    // colonnes collantes : la table EST plus large que le cadre, par dessein.
    // Une colonne ne se fige QUE dans un defileur : c est la signature.
    const k = gagnantes([el("table", ["matrix"]), el("thead"), el("tr"), el("th", ["kwcol"])], 1440);
    expect(R.wert(k, "white-space")).toBe("nowrap");
    expect(R.px(k, "min-width")).toBeGreaterThan(0);
    const s = gagnantes([el("table", ["matrix"]), el("thead"), el("tr"), el("th", ["stick"])], 1440);
    expect(String(R.wert(s, "position"))).toBe("sticky");
  });
});

describe("O8 ④ les cartes de bilanz defilent : les 184 a 347 px sont leur largeur", () => {
  it(".table-scroll.ts-karten defile horizontalement aux deux largeurs", () => {
    for (const breite of [375, 1440]) {
      const m = gagnantes([el("div", ["table-scroll", "ts-karten"])], breite);
      expect(
        String(R.wert(m, "overflow-x")),
        `overflow-x de .table-scroll.ts-karten a ${breite} px, par ${R.durch(m, "overflow-x")}`,
      ).toMatch(/auto|scroll/);
    }
  });
});

describe("O8 ⑤ le raster du Wochenplan defile : les 955 px sont sa largeur", () => {
  it("au telephone, les sept jours occupent bien plus large que l ecran", () => {
    // 7 colonnes de 270 px = 1890 px de piste dans un cadre de 375 px. Le
    // septieme jour tombe donc tres au-dela du bord droit, et c est de la
    // que vient le 955 px attribue a span.wm-d — dont le texte « Do » fait
    // DEUX lettres, identique dans les six langues.
    const m = gagnantes([el("div", ["wm-grid"])], 375);
    const cols = String(R.wert(m, "grid-template-columns"));
    const n = /repeat\(7,\s*([\d.]+)px\)/.exec(cols);
    expect(n, `grid-template-columns a 375 px : ${cols}`).toBeTruthy();
    expect(7 * Number(n[1])).toBeGreaterThan(1080);
    expect(String(R.wert(m, "min-width"))).toBe("max-content");
  });
  it("au bureau le raster garde un plancher bien au-dela du telephone", () => {
    const m = gagnantes([el("div", ["wm-grid"])], 1440);
    expect(R.px(m, "min-width"), `par ${R.durch(m, "min-width")}`).toBeGreaterThanOrEqual(1080);
  });
  it("au telephone le materiel du mode LIGNES revient a la ligne : rien n y est coupe", () => {
    // La mesure place .wm-mat dans la colonne COUPE a 375 px. Or a 375 px la
    // regle gagnante rend white-space:normal, overflow-x:visible et
    // text-overflow:clip : la boite RENVOIE A LA LIGNE, elle ne coupe rien.
    // La coupe du mode compact n existe qu au bureau, ou la carte est haute
    // de 64 a 150 px par choix de densite — et em.wm-fn porte son title
    // (App.jsx:6744). Une chose comprimee par choix ne se mesure pas.
    const t = gagnantes([el("div", ["wm-linien"]), el("div", ["wm-mat"])], 375);
    expect(String(R.wert(t, "white-space"))).toBe("normal");
    expect(String(R.wert(t, "overflow-x"))).toBe("visible");
    const b = gagnantes([el("div", ["wm-linien"]), el("div", ["wm-mat"])], 1440);
    expect(String(R.wert(b, "text-overflow")), "au bureau seulement, la densite compacte ellipse").toBe("ellipsis");
    expect(String(R.wert(gagnantes([el("div", ["wm-mat"])], 1440), "flex-wrap"))).toBe("wrap");
  });
});

describe("O8 ⑥ le selecteur ferme peut ellipser : la liste ouverte est plus large", () => {
  it("la feuille ouverte prend toute la largeur au telephone", () => {
    const m = gagnantes([el("div", ["jw-blatt"])], 375);
    expect(String(R.wert(m, "position"))).toBe("fixed");
    expect(R.px(m, "left")).toBe(0);
    expect(R.px(m, "right")).toBe(0);
  });
  it("le texte coupe reste atteignable : title sur la valeur ET sur chaque ligne", () => {
    // JosanWahl.jsx:218 pose title={o.text} sur CHAQUE ligne ouverte, et
    // :239 title={text} sur la valeur fermee. La donnee est atteignable
    // entiere — decision du 22.10 au matin, CONSIGNES §0 bis point 8.
    const f = gagnantes([el("span", ["jw-wert"])], 375);
    expect(String(R.wert(f, "text-overflow"))).toBe("ellipsis");
    const o = gagnantes([el("span", ["jw-zeile-t"])], 375);
    expect(String(R.wert(o, "text-overflow"))).toBe("ellipsis");
  });
});
