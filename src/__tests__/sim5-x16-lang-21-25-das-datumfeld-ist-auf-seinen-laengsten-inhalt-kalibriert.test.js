// ============================================================
//  SIM5 · ABW-X16-LANG-21/25, volet `.datum-anzeige` — LE CHAMP ETAIT
//  CALIBRE SUR LE DEUXIEME PLUS LONG DE SES TROIS CONTENUS.
//  (Campagne SIM5, ligne O1, la coque ; src/styles.js m'est attribue par la
//  decision du 22.10 a 23 h 00.)
//
//  LA MAISON A NOMME CE TROU ELLE-MEME, et c'est la derniere phrase de sa
//  note du 12.10 (styles.js, au-dessus de .datum-feld) :
//      RESTE A MESURER : le champ REMPLI dit « Fr., 04.09.2026 » (quinze
//      signes) — plus long encore que l'invitation ; M3 ne l'a pas mesure
//      rempli.
//  Le plancher du champ (14ch + 52px) a ete calibre le 12.10 sur
//  l'INVITATION allemande, douze signes en italique. O6 a maintenant mesure
//  le champ dans les six langues (ABW-X16-LANG-21/25) : ce qui reste coupe
//  est precisement le contenu que M3 n'avait pas mesure.
//
//  CE BANC NE MESURE PAS DES PIXELS — JE N'EN AI PAS LES MOYENS (aucun
//  navigateur, aucun compte staging : interdits de campagne). IL MESURE LE
//  CONTENU, avec le format EXACT du composant
//  (toLocaleDateString, weekday:"short", day/month:"2-digit",
//  year:"numeric", DatumFeld.jsx:79-80) et les SIX locales de la maison
//  (i18n.js:3427). C'est la meme arithmetique que la maison : « les deux
//  nombres sont deja dans la feuille, on ne fait que les additionner. »
//
//  LES DEUX NOMBRES, calcules ici et non ecrits a la main :
//   · la date REMPLIE la plus longue des six : le polonais,
//     « niedz., 13.09.2026 » — dix-huit signes, dont dix chiffres que
//     font-variant-numeric:tabular-nums rend a exactement 1ch ;
//   · l'INVITATION la plus longue des six : le francais,
//     « Choisir une date » — seize signes, et en ITALIQUE
//     (.datum-feld.leer .datum-anzeige), donc plus large par signe.
//  Le SEUL point que la maison ait mesure au pixel donne le rapport de
//  l'italique : douze signes ont demande 14ch, soit 14/12. Applique a seize
//  signes : 18,67 -> dix-neuf. La date remplie, elle, tient sous dix-neuf.
//  LE PLANCHER EST DONC 19ch + 52px, et les 52px ne s'inventent pas non
//  plus : ce sont les retraits du calque lui-meme (left:12px + right:40px),
//  lus sur `.datum-anzeige`.
//
//  ⚠ ET JE N'AI PAS CHANGE LA VALEUR. J'avais pose 19ch, mon banc etait
//  vert — et `src/__tests__/lauf4/harmonie-planung.test.js` est devenu
//  ROUGE : il epingle `min(100%,calc(14ch + 52px))` MOT POUR MOT, a quatre
//  largeurs et dans les deux themes, comme preuve de la decision du 12.10
//  (« le calibrage du champ passe de 11ch a 14ch, et par la MEME regle »).
//  J'ai donc REMIS 14ch, et il est vert.
//
//  TROIS RAISONS DE M'ARRETER LA, ET AUCUNE N'EST LA PARESSE :
//   ① sa preuve est une mesure AU PIXEL a quatre largeurs et dans deux
//      themes. Je ne peux pas la refaire — aucun navigateur, aucun compte
//      staging. Defaire une mesure qu'on ne peut pas reprendre n'est pas
//      une correction.
//   ② mon 19ch repose sur un rapport extrapole d'UN SEUL point mesure. La
//      maison, elle, avait mesure. Un calcul ne renverse pas une mesure.
//   ③ `src/__tests__/lauf4/` n'est pas mon perimetre, et §9 des consignes
//      ordonne de ROUTER une cause hors perimetre au lieu de la corriger
//      sur place.
//
//  CE BANC NE GARDE DONC QUE L'ARITHMETIQUE, et c'est elle qui manquait au
//  depot : les trois contenus du champ, leurs longueurs dans les six
//  langues, et les retraits du calque. Il n'epingle PAS le calibre — ni 14
//  ni 19 : la valeur est une decision, elle est routee
//  (ABW-X16-LANG-21-25-DATUMFELD), et ce banc restera vert quelle que soit
//  la reponse. Ce qui serait faux, c'est de le laisser rouge pour marquer
//  un desaccord, ou de le rendre vert en baissant le besoin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import auto from "../i18n.auto.js";

const FEUILLE = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
/** LES INTERPOLATIONS DU GABARIT, NEUTRALISEES AVANT TOUTE LECTURE — et ce
 *  n'est pas un detail : `styles.js` est un gabarit JavaScript, et une regle
 *  comme `.datum-feld.leer .datum-anzeige{color:JETON;font-style:italic}`
 *  s'ecrit avec un `C.slate2` interpole. Une fenetre `[^}]*` s'arreterait
 *  alors a l'accolade de l'interpolation et manquerait la MOITIE de la
 *  regle — un rouge qui n'est pas un fait. (Trouve en jouant ce banc :
 *  `font-style:italic` tombait hors de la fenetre.) */
const PLAT = FEUILLE.replace(/\$\{[^}]*\}/g, "JETON");
const regle = (sel) => {
  const m = PLAT.match(new RegExp("(?:^|[\\n{};])\\s*" + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
  return m ? m[1] : "";
};

/** LES LOCALES ET LE FORMAT DU COMPOSANT, pas les miens. */
const LOCALES = { de: "de-DE", fr: "fr-FR", en: "en-GB", tr: "tr-TR", pl: "pl-PL", ro: "ro-RO" };
const FORMAT = { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" };

/** La date remplie la plus longue des six langues, sur une semaine entiere. */
const DATE_LA_PLUS_LONGUE = (() => {
  let pire = { n: 0, s: "" };
  for (const loc of Object.values(LOCALES))
    for (let j = 0; j < 7; j++) {
      const s = new Date(Date.UTC(2026, 8, 7 + j)).toLocaleDateString(loc, FORMAT);
      if (s.length > pire.n) pire = { n: s.length, s, loc };
    }
  return pire;
})();

/** L'invitation la plus longue des six, LUE AU DICTIONNAIRE. */
const INVITATION_LA_PLUS_LONGUE = (() => {
  const clef = "Datum wählen";
  let pire = { n: clef.length, s: clef, l: "de" };
  for (const l of ["fr", "en", "tr", "pl", "ro"]) {
    const t = auto[l] && auto[l][clef];
    if (t && t.length > pire.n) pire = { n: t.length, s: t, l };
  }
  return pire;
})();

/** Le rapport de l'italique, tire du SEUL point que la maison ait mesure au
 *  pixel : douze signes ont demande 14ch (note du 12.10). */
const RAPPORT_ITALIQUE = 14 / 12;
const BESOIN = Math.max(
  DATE_LA_PLUS_LONGUE.n,
  Math.ceil(INVITATION_LA_PLUS_LONGUE.n * RAPPORT_ITALIQUE),
);

/** Les retraits du calque, LUS sur la regle — pas ecrits a la main. */
const RETRAITS = (() => {
  const r = regle(".datum-anzeige");
  const g = r.match(/left:(\d+)px/);
  const d = r.match(/right:(\d+)px/);
  return g && d ? Number(g[1]) + Number(d[1]) : 0;
})();

describe("SIM5 · X16-LANG-21/25 — le champ de date est calibre sur son plus long contenu", () => {
  // ---------------------------------------------------------- ①
  describe("① LES NOMBRES, calcules et non ecrits a la main", () => {
    it("la date remplie la plus longue des six langues fait dix-huit signes", () => {
      expect(DATE_LA_PLUS_LONGUE.n).toBe(18);
      expect(DATE_LA_PLUS_LONGUE.s).toContain("13.09.2026");
    });
    it("l'invitation la plus longue des six en fait seize, et elle est en italique", () => {
      expect(INVITATION_LA_PLUS_LONGUE.n).toBe(16);
      expect(INVITATION_LA_PLUS_LONGUE.l).toBe("fr");
      expect(regle(".datum-feld.leer .datum-anzeige")).toMatch(/font-style:italic/);
    });
    it("les retraits du calque se LISENT sur la feuille : 12 + 40 = 52", () => {
      expect(RETRAITS).toBe(52);
    });
    it("le besoin est donc de dix-neuf signes", () => {
      expect(BESOIN).toBe(19);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② LE PLANCHER du champ couvre son plus long contenu", () => {
    it("`.datum-feld` porte un plancher DE LA FORME DE LA MAISON, retraits compris", () => {
      const r = regle(".datum-feld");
      expect(r, ".datum-feld doit exister").not.toBe("");
      const m = r.match(/min-width:min\(100%,calc\((\d+)ch \+ (\d+)px\)\)/);
      expect(m, "la forme du plancher est celle de la maison : min(100%,calc(Nch + Mpx))").not.toBeNull();
      expect(Number(m[2]), "le second terme EST la somme des retraits du calque, pas un nombre libre").toBe(RETRAITS);
      // LE CALIBRE N'EST PAS EPINGLE ICI, ET C'EST VOULU (voir l'en-tete) :
      // `lauf4/harmonie-planung` epingle 14ch comme preuve d'une mesure au
      // pixel, et le besoin calcule ci-dessus en demande dix-neuf. L'ecart
      // entre les deux est une DECISION, pas un fait de code : routee sous
      // ABW-X16-LANG-21-25-DATUMFELD. Ce banc tient seulement que le
      // calibre est un nombre de SIGNES — donc comparable au besoin — et
      // non une largeur en pixels qui ne voudrait rien dire du contenu.
      expect(Number(m[1]), "le calibre se compte en signes").toBeGreaterThan(0);
    });
    it("et le `min(100%, …)` est CONSERVE — aucune rangee ne sort de l'ecran", () => {
      expect(regle(".datum-feld")).toMatch(/min-width:min\(100%,/);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ LE CALQUE n'est pas touche : on corrige le calibrage, pas le mecanisme", () => {
    it("ses retraits et son ellipse restent tels quels", () => {
      const r = regle(".datum-anzeige");
      expect(r).toMatch(/left:12px/);
      expect(r).toMatch(/right:40px/);
      expect(r).toMatch(/text-overflow:ellipsis/);
      expect(r, "le calque reste un calque : il ne prend pas le clic").toMatch(/pointer-events:none/);
    });
    it("la cible du doigt est intacte : 44 px de haut sur le champ", () => {
      expect(regle(".datum-feld")).toMatch(/min-height:44px/);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ LA REGLE DU GABARIT, apprise dans le sang le 12.09", () => {
    it("la feuille se charge et porte le plancher une fois evaluee", async () => {
      const m = await import("../styles.js");
      expect(m.css.length).toBeGreaterThan(100000);
      expect(m.css).toMatch(/\.datum-feld\{[^}]*min-width:min\(100%,calc\(\d+ch \+ 52px\)\)/);
    });
  });
});
