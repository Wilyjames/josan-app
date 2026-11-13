// ============================================================
//  P1 · LES ECRANS DES PHASES A ET B, RAFFINES — clause 228, section 4C.
//
//  D OU VIENT CE BANC. Proprietaire, 29.09.2026 : il n est pas satisfait du
//  design ni du rendu ; tout ce qui a ete livre en phases A, B et C et
//  tout ce qui viendra doit etre mobile responsive, raffine, beau,
//  premium, au telephone comme sur ordinateur, pour TOUS les updates.
//  P0 a pose le langage (jetons, composants, docs/DESIGN-PREMIUM.md).
//  P1 reprend dessus les cinq ecrans des phases A et B : la bande de
//  Zusatz de la cellule du Wochenplan, le Schicht-Detail, l
//  Import-Vorschau, la section Kombinationen des Stammdaten, Material et
//  ses Box.
//
//  CE QU IL PROUVE. Sur les valeurs LUES dans la feuille construite, par
//  le resolveur de cascade hors ligne (src/__tests__/_kaskade.js) : pour
//  chaque ecran de ce lot, ce que la cascade rend VRAIMENT a 375 et a
//  1280 px, en clair et en sombre. Aucune valeur n est recopiee ici : un
//  banc qui repeterait la feuille ne ferait que confirmer sa propre copie.
//
//  CE QU IL NE PROUVE PAS. Un banc n est pas un navigateur : il ne rend
//  aucun pixel, il ne connait pas la largeur d un glyphe, il ne dit pas
//  si un ecran est beau, il ne voit ni la densite reelle ni l alignement
//  optique. La preuve d ecran reste due — c est le sweep premium de P4.
//  Le resolveur ignore par ailleurs les combinateurs de freres (~ et +) :
//  une regle ignoree ne peut que RATER une mise en forme, jamais en
//  inventer une, donc il peut crier a tort mais ne peut pas taire un
//  defaut.
//
//  DEUX ETAGES. UNIT : la feuille seule. KETTE : les ecrans qui la
//  portent vraiment, lus dans leur JSX — une regle juste sur un selecteur
//  que personne n ecrit ne dessine rien.
//
//  FIXTURES. Les feuilles d essai de la section « temoins » sont
//  INVENTEES pour ce banc et ne decrivent aucun ecran de la maison.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { bisElementende } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
// FS_SKALA : l echelle typographique de la maison, en pixels. Le resolveur
// hors ligne ne lit pas `:root` (il n a pas d element racine a quoi
// l accrocher), donc `var(--fs-sm)` lui reste tel quel. Comparer deux
// tailles demande la table qui les definit, et c est celle-ci — la source
// que la feuille elle-meme emploie, pas une copie ecrite dans le banc.
import { css, FS_SKALA } from "../styles.js";
import { resolveur, kontrast, ohneKommentare, HEX_SEUL } from "./_kaskade.js";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const R = resolveur(css);

/** Le bloc que P1 a ecrit, isole par ses deux ancres. Tout ce que ce banc
 *  reproche a « mon bloc » se lit ici, jamais dans la feuille entiere :
 *  les couleurs en dur des phases A et B ne sont pas de ce lot, et P0 a
 *  dit pourquoi elles se reprennent ecran par ecran (DESIGN-PREMIUM 10.6).
 *  On recule jusqu au /* qui ouvre le commentaire d en-tete, sinon
 *  ohneKommentare() ne peut plus le retirer et le banc lirait les mots du
 *  commentaire comme des regles — P0 a paye ce piege avant nous. */
const BLOC = (() => {
  const a = css.indexOf("== ANKER-P1-SCHIRME ==");
  const b = css.indexOf("---- fin ANKER-P1-SCHIRME ----");
  if (!(a > -1 && b > a)) return "";
  const debut = css.lastIndexOf("/*", a);
  return css.slice(debut > -1 ? debut : a, b);
})();

const HTML = { tag: "html", classes: [], attrs: {} };
const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
const INHALT = { tag: "main", classes: ["content"], attrs: {} };
const el = (tag, classes, etat = [], attrs = {}) => ({ tag, classes, attrs, etat });
const pile = (thema, ...els) => [thema === "dunkel" ? HTML_D : HTML, INHALT, ...els];
const messen = (thema, breite, ...els) => R.rechnen(pile(thema, ...els), { thema, breite });

const THEMEN = ["hell", "dunkel"];
const BREITEN = [375, 1280];
const SEUIL = 4.5;

// ------------------------------------------------------------------
//  ETAGE 1 — UNIT : ce que la feuille rend, aux deux largeurs et dans
//  les deux themes.
// ------------------------------------------------------------------
describe("UNIT · le bloc P1 existe, et il ne prend rien a personne", () => {
  it("les deux ancres encadrent un bloc non vide", () => {
    expect(css).toContain("== ANKER-P1-SCHIRME ==");
    expect(css).toContain("---- fin ANKER-P1-SCHIRME ----");
    expect(BLOC.length).toBeGreaterThan(2000);
  });

  it("le bloc n ajoute aucun !important — le plafond de 105 de la maison ne monte pas", () => {
    expect((ohneKommentare(BLOC).match(/!important/g) || []).length).toBe(0);
    expect((ohneKommentare(css).match(/!important/g) || []).length).toBeLessThanOrEqual(105);
  });

  it("le bloc n ecrit aucune couleur en dur, aucun degrade, aucune ombre neuve", () => {
    const sans = ohneKommentare(BLOC);
    expect(sans.match(/#[0-9a-fA-F]{3,8}\b/g) || []).toEqual([]);
    expect(sans.match(/\b(rgb|rgba|hsl|hsla|color-mix)\(/g) || []).toEqual([]);
    expect(sans.match(/gradient\(/g) || []).toEqual([]);
    // Une ombre n est pas interdite : une ombre ECRITE l est. Chaque valeur
    // est soit `none`, soit la citation d une des trois elevations normees,
    // et aucune n est plus lourde que --sh-3 (DESIGN-PREMIUM, section 8.3).
    const ombres = [...sans.matchAll(/box-shadow\s*:\s*([^;}]+)/g)].map((m) => m[1].trim());
    expect(ombres.length).toBeGreaterThan(0);
    for (const o of ombres) expect(o, "ombre ecrite a la main : " + o).toMatch(/^(none|var\(--sh-[123]\))$/);
  });

  it("le bloc ne declare ni ne renomme un seul jeton — P0 seul les ecrit", () => {
    const sans = ohneKommentare(BLOC);
    // Une DECLARATION de jeton, c est « --x: » en debut de declaration ;
    // une CITATION, c est var(--x). Le bloc n a le droit qu aux citations.
    expect(sans.match(/(^|[;{\s])--[\w-]+\s*:/g) || []).toEqual([]);
    expect((sans.match(/var\(--/g) || []).length).toBeGreaterThan(40);
  });

  it("TEMOIN POSITIF — les memes compteurs voient bien ce qu ils interdisent", () => {
    const faux = "/* rien ici */ .x{color:#AABBCC !important;background:linear-gradient(red,blue)} :root{--y:1px}";
    const sans = ohneKommentare(faux);
    expect((sans.match(/!important/g) || []).length).toBe(1);
    expect((sans.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length).toBe(1);
    expect((sans.match(/gradient\(/g) || []).length).toBe(1);
    expect((sans.match(/(^|[;{\s])--[\w-]+\s*:/g) || []).length).toBe(1);
  });

  it("AUCUNE PROSE HORS COMMENTAIRE — le second piege du gabarit, apres l accent grave", () => {
    // 29.09.2026, reprise P1 — MESURE, PAS SUPPOSITION. Une reprise de ce
    // bloc a ajoute du texte APRES le `*/` qui fermait un commentaire : la
    // phrase est restee dans la feuille, en CSS cru, suivie d un second
    // `*/` orphelin. `node --check` ne voit rien (c est dans un literal),
    // le fichier s importe, la feuille se construit — et le navigateur
    // avale la ligne entiere jusqu a l accolade suivante, ce qui a fait
    // disparaitre la regle d erreur du panneau. Le banc de cascade l a
    // dit, mais par un contraste nul, huit cas plus loin : une garde qui
    // NOMME la cause vaut mieux qu un symptome.
    //
    // La regle : hors commentaire, toute ligne non vide du bloc est soit
    // une ouverture ou fermeture d accolade, soit une declaration, soit un
    // selecteur — donc elle se termine par `{`, `}`, `;` ou `,`. Une
    // phrase francaise ne finit par aucun des quatre.
    // La tranche du bloc s arrete AVANT le `*/` de sa propre marque de
    // fin : le `/*` qui l ouvre est donc toujours pendant, et il ne prouve
    // rien. On le retire par le nom de la marque, pas en jetant la
    // derniere ligne — une garde qui jette une ligne au hasard finit par
    // jeter la seule qui comptait.
    const corps = ohneKommentare(BLOC).replace(/\/\*\s*$/, "");
    const lignes = corps.split("\n").map((l) => l.trim()).filter(Boolean);
    expect(lignes.length).toBeGreaterThan(40);
    const suspectes = lignes.filter((l) => !/[{};,]$/.test(l));
    expect(suspectes, "prose ou fragment hors commentaire : " + suspectes.join(" | ")).toEqual([]);
    // …et aucun `*/` ne traine hors d un commentaire.
    expect(corps).not.toContain("*/");
  });

  it("TEMOIN POSITIF — la garde de la prose sait reconnaitre le defaut qui l a fait naitre", () => {
    const faux = "/* un commentaire. */\n   suite de phrase restee dehors. */\n.x{color:red}";
    const sans = ohneKommentare(faux);
    const suspectes = sans.split("\n").map((l) => l.trim()).filter(Boolean)
      .filter((l) => !/[{};,]$/.test(l));
    expect(suspectes.length, "la phrase orpheline doit etre vue").toBe(1);
    // …et elle laisse passer une feuille saine, selecteurs groupes compris.
    const sain = "/* c */\n.a,\n.b{color:red;\n background:blue}\n@media(max-width:430px){\n .a{top:0}\n}";
    const propres = ohneKommentare(sain).split("\n").map((l) => l.trim()).filter(Boolean)
      .filter((l) => !/[{};,]$/.test(l));
    expect(propres, "une feuille saine ne doit rien declencher").toEqual([]);
  });

  it("le telephone garde le dernier mot : les media queries du bloc sont en FIN de bloc", () => {
    const premiere = BLOC.indexOf("@media");
    expect(premiere).toBeGreaterThan(-1);
    // Apres le premier @media il ne reste plus une seule regle de bureau :
    // tout ce qui suit vit DANS une requete de media.
    const apres = BLOC.slice(premiere);
    const horsMedia = ohneKommentare(apres).split("@media").shift();
    expect(horsMedia.trim()).toBe("");
  });
});

describe("UNIT · ecran 1 — la bande de Zusatz de la cellule du Wochenplan", () => {
  const bande = (t, b) => messen(t, b, el("div", ["k2-strip", "k2-zusatz"]));

  it("elle se replie a TOUTE largeur : six pastilles plus un lien ne tiennent pas sur une ligne", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      expect(R.wert(bande(t, b), "flex-wrap", t), t + " " + b).toBe("wrap");
    }
  });

  it("la classe .k2-zusatz obtient enfin quelque chose — avant, elle n etait declaree nulle part", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      expect(R.durch(bande(t, b), "flex-wrap")).toContain("k2-zusatz");
    }
  });

  it("la phrase de l etat vide prend sa ligne, sa taille et son encre", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const m = messen(t, b, el("div", ["k2-strip", "k2-zusatz"]), el("span", ["fns"]));
      expect(R.wert(m, "flex", t)).toBe("1 1 220px");
      // 02.10.2026 (fa42b695) : un enfant de rangée porte un plancher, la
      // phrase ne peut plus être écrasée à zéro par un voisin.
      expect(R.wert(m, "min-width", t)).toBe("min(100%,18ch)");
      expect(R.wert(m, "font-size", t)).toBe(R.jeton("--t-klein", t));
    }
  });

  it("l encre de cette phrase tient 4,5:1 sur le fond REEL de la bande, dans les deux themes", () => {
    for (const t of THEMEN) {
      const fond = R.wert(bande(t, 1280), "background", t);
      expect(HEX_SEUL.test(fond), "fond non mesurable : " + fond).toBe(true);
      const m = messen(t, 1280, el("div", ["k2-strip", "k2-zusatz"]), el("span", ["fns"]));
      const encre = R.wert(m, "color", t);
      expect(kontrast(encre, fond), t + " " + encre + " sur " + fond).toBeGreaterThanOrEqual(SEUIL);
    }
  });

  it("la seule porte vers le panneau est un controle : cible au pouce au telephone, anneau de focus partout", () => {
    for (const t of THEMEN) {
      const tel = messen(t, 375, el("div", ["k2-strip", "k2-zusatz"]), el("button", ["linkbtn"]));
      expect(R.px(tel, "min-height", t)).toBeGreaterThanOrEqual(44);
      expect(R.wert(tel, "width", t)).toBe("100%");
      const foc = messen(t, 1280, el("div", ["k2-strip", "k2-zusatz"]), el("button", ["linkbtn"], ["focus-visible"]));
      expect(R.wert(foc, "outline", t)).toContain("var(--fokus)");
      const surv = messen(t, 1280, el("div", ["k2-strip", "k2-zusatz"]), el("button", ["linkbtn"], ["hover"]));
      expect(R.wert(surv, "background", t)).toBe(R.jeton("--akzent-weich", t));
    }
  });
});

describe("UNIT · ecrans 2 et 3 — le panneau : Schicht-Detail et Import-Vorschau", () => {
  const kopf = (t, b, cls) => messen(t, b, el("section", [cls === "sd-kopf" ? "sd" : "iv", cls === "sd-kopf" ? "sd-telefon" : "iv-telefon"]), el("header", [cls]));

  for (const cls of ["sd-kopf", "iv-kopf"]) {
    it("." + cls + " colle en haut, aux deux largeurs et dans les deux themes", () => {
      for (const t of THEMEN) for (const b of BREITEN) {
        const m = kopf(t, b, cls);
        expect(R.wert(m, "position", t), t + " " + b).toBe("sticky");
        // 30.09.2026 — « en haut » veut dire : à l'opposé de l'air de son
        // défileur. Hors d'un .modal-b qui défile (ce panneau-ci, et tout le
        // bureau), --modal-b-klebt n'existe pas et le repli vaut 0 ; dans
        // .modal-b au téléphone, il couvre ses 16 px d'air, où le contenu
        // passait au-dessus du titre (banc revue-premium-30-09-mesures ②).
        expect(String(m.get("top").wert).trim()).toBe("calc(var(--modal-b-klebt, 0px) * -1)");
        expect(m.get("--modal-b-klebt"), "aucun décalage hors du défileur .modal-b").toBeUndefined();
      }
    });

    it("." + cls + " porte la couleur de SON panneau, sans ajouter un ton a la maison", () => {
      for (const t of THEMEN) for (const b of BREITEN) {
        // inherit prend la valeur du parent : le panneau vaut #FFFFFF en
        // clair et une surface de coque en sombre, et ce sombre-la n est
        // aucun jeton. L ecrire serait une couleur en dur de plus.
        expect(R.wert(kopf(t, b, cls), "background", t)).toBe("inherit");
      }
    });
  }

  it("le panneau a bien un fond opaque sous son en-tete collant — sinon le texte passe au travers", () => {
    for (const t of THEMEN) for (const cls of ["sd", "iv"]) {
      const m = messen(t, 1280, el("section", [cls]));
      expect(HEX_SEUL.test(R.wert(m, "background", t)), t + " " + cls).toBe(true);
    }
  });

  it("la croix de fermeture repond avant le clic et porte son anneau a sa propre specificite", () => {
    for (const t of THEMEN) {
      const repos = messen(t, 375, el("section", ["sd", "sd-telefon"]), el("header", ["sd-kopf"]), el("button", ["sd-x"]));
      expect(R.px(repos, "min-height", t)).toBeGreaterThanOrEqual(44);
      expect(R.px(repos, "min-width", t)).toBeGreaterThanOrEqual(44);
      expect(R.wert(repos, "border-radius", t)).toBe(R.jeton("--r-knopf", t));
      const surv = messen(t, 1280, el("section", ["sd"]), el("header", ["sd-kopf"]), el("button", ["sd-x"], ["hover"]));
      expect(R.wert(surv, "background", t)).toBe(R.jeton("--flaeche-tief", t));
      const foc = messen(t, 1280, el("section", ["sd"]), el("header", ["sd-kopf"]), el("button", ["sd-x"], ["focus-visible"]));
      expect(R.durch(foc, "outline")).toContain("sd-x");
    }
  });

  it("L ERREUR DU PANNEAU TRAVERSE ENFIN LE THEME — elle rendait le meme creme sur un ecran charbon", () => {
    const lus = {};
    for (const t of THEMEN) {
      const m = messen(t, 1280, el("section", ["sd"]), el("div", ["sd-fehler"]));
      const fond = R.wert(m, "background", t), encre = R.wert(m, "color", t);
      expect(HEX_SEUL.test(fond) && HEX_SEUL.test(encre), t).toBe(true);
      expect(kontrast(encre, fond), t + " " + encre + " sur " + fond).toBeGreaterThanOrEqual(SEUIL);
      expect(R.wert(m, "border-left", t)).toContain("var(--st-gefahr)");
      lus[t] = fond + "/" + encre;
    }
    // C EST LE COEUR DU DEFAUT : les deux themes ne doivent plus rendre la
    // meme chose. Avant P1 ils rendaient #F7E9E7/#A2332F tous les deux.
    expect(lus.hell).not.toBe(lus.dunkel);
  });

  it("les deux portes de la phase C repondent au pointeur, et leur refus cesse de dire clique-moi", () => {
    const porte = (t, etat) => messen(t, 1280, el("section", ["sd"]),
      el("div", ["sd-sek", "sd-phasec"]), el("button", ["sd-mehr"], etat));
    for (const t of THEMEN) {
      expect(R.wert(porte(t, []), "border-radius", t)).toBe(R.jeton("--r-knopf", t));
      const surv = porte(t, ["hover"]);
      expect(R.wert(surv, "box-shadow", t), t).toBe(R.jeton("--sh-2", t));
      expect(R.wert(surv, "transform", t)).toContain("translateY(-1px)");
      const off = porte(t, ["disabled"]);
      expect(R.wert(off, "cursor", t), t).toBe("not-allowed");
      // Un survol ne doit PAS soulever un bouton qui refuse.
      const offSurv = porte(t, ["disabled", "hover"]);
      expect(R.wert(offSurv, "transform", t)).toBe("none");
      // L anneau bascule avec le theme : la regle generale ecrit l or clair
      // en dur, et cet or-la se pose alors sur une coque sombre.
      const foc = porte(t, ["focus-visible"]);
      expect(R.wert(foc, "outline", t)).toContain("var(--fokus)");
      expect(R.durch(foc, "outline")).toContain("sd-mehr");
    }
    // Et le jeton d anneau n est PAS le meme dans les deux themes.
    expect(R.jeton("--fokus", "hell")).not.toBe(R.jeton("--fokus", "dunkel"));
  });

  it("au telephone ces deux portes prennent la largeur et le pouce", () => {
    for (const t of THEMEN) {
      const m = messen(t, 375, el("section", ["sd"]), el("div", ["sd-sek", "sd-phasec"]), el("button", ["sd-mehr"]));
      expect(R.wert(m, "width", t)).toBe("100%");
      expect(R.px(m, "min-height", t)).toBeGreaterThanOrEqual(44);
    }
  });

  it("le titre du panneau cite l echelle, pas une taille de plus", () => {
    for (const t of THEMEN) for (const cls of ["sd-kopf", "iv-kopf"]) {
      const m = messen(t, 1280, el("section", [cls === "sd-kopf" ? "sd" : "iv"]), el("header", [cls]), el("h3", []));
      expect(R.wert(m, "font-size", t)).toBe(R.jeton("--t-kopf", t));
      expect(R.wert(m, "font-weight", t)).toBe(R.jeton("--fw-stark", t));
      expect(R.wert(m, "line-height", t)).toBe(R.jeton("--lh-eng", t));
    }
  });

  it("l aide et le sous-titre se lisent sur une largeur de lecture, pas sur 1 200 px", () => {
    for (const t of THEMEN) for (const cls of ["sd", "iv"]) {
      const sub = messen(t, 1280, el("section", [cls]), el("header", [cls + "-kopf"]), el("div", [cls + "-kopf-sub"]));
      expect(R.wert(sub, "max-width", t)).toBe(R.jeton("--lese", t));
      const hint = messen(t, 1280, el("section", [cls]), el("div", ["hint"]));
      expect(R.wert(hint, "max-width", t)).toBe(R.jeton("--lese", t));
    }
  });

  it("au telephone le panneau est a fond perdu : les zones sures deviennent son rembourrage", () => {
    for (const t of THEMEN) for (const cls of ["sd-telefon", "iv-telefon"]) {
      const m = messen(t, 375, el("section", [cls.slice(0, 2), cls]));
      for (const [prop, jeton] of [["padding-left", "--sicher-links"], ["padding-right", "--sicher-rechts"]]) {
        expect(R.wert(m, prop, t), cls + " " + prop).toContain("var(" + jeton + ")");
      }
    }
    // Sur ordinateur, aucune zone sure : ce serait un rembourrage errant.
    for (const t of THEMEN) {
      const m = messen(t, 1280, el("section", ["sd", "sd-telefon"]));
      expect(String(R.wert(m, "padding-left", t))).not.toContain("--sicher-");
    }
  });

  it("la zone sure du BAS se porte une seule fois, et par la piece qui touche le bord", () => {
    for (const t of THEMEN) {
      // Le Schicht-Detail n a pas de pied collant : c est le panneau qui la porte.
      const sd = messen(t, 375, el("section", ["sd", "sd-telefon"]));
      expect(R.wert(sd, "padding-bottom", t), t).toContain("var(--sicher-unten)");
      // L Import-Vorschau en a un : c est LUI qui se pose au bas du regard.
      const iv = messen(t, 375, el("section", ["iv", "iv-telefon"]));
      expect(String(R.wert(iv, "padding-bottom", t)), t).not.toContain("--sicher-");
      const fuss = messen(t, 375, el("section", ["iv", "iv-telefon"]), el("footer", ["iv-fuss"]));
      expect(R.wert(fuss, "padding-bottom", t)).toContain("var(--sicher-unten)");
    }
  });

  it("l en-tete collant deborde le rembourrage ENTIER, zone sure comprise", () => {
    for (const t of THEMEN) for (const cls of ["sd-kopf", "iv-kopf"]) {
      const m = messen(t, 375, el("section", [cls.slice(0, 2), cls.slice(0, 2) + "-telefon"]), el("header", [cls]));
      for (const [prop, jeton] of [["margin-left", "--sicher-links"], ["margin-right", "--sicher-rechts"]]) {
        const v = String(R.wert(m, prop, t));
        expect(v, cls + " " + prop).toContain("var(" + jeton + ")");
        expect(v, cls + " " + prop + " doit etre NEGATIF").toContain("* -1");
      }
      // Et il n est plus arrondi : a cette largeur le panneau est a fond perdu.
      expect(R.wert(m, "border-radius", t)).toBe("0");
    }
  });
});

describe("UNIT · ecran 3 — la PORTE de l Import-Vorschau", () => {
  const fuss = (t, b) => messen(t, b, el("section", ["iv", "iv-telefon"]), el("footer", ["iv-fuss"]));

  it("le pied colle en bas a TOUTE largeur — le bouton qui confirme vivait apres la liste", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const m = fuss(t, b);
      expect(R.wert(m, "position", t), t + " " + b).toBe("sticky");
      expect(R.px(m, "bottom", t)).toBe(0);
      expect(R.wert(m, "background", t)).toBe("inherit");
    }
  });

  it("au telephone il descend en colonne, au pouce, sur la zone sure", () => {
    for (const t of THEMEN) {
      const m = fuss(t, 375);
      expect(R.wert(m, "flex-direction", t)).toBe("column");
      expect(R.wert(m, "padding-bottom", t)).toContain("var(--sicher-unten)");
      const ok = messen(t, 375, el("section", ["iv", "iv-telefon"]), el("footer", ["iv-fuss"]), el("button", ["btn-prim", "iv-ok"]));
      expect(R.px(ok, "min-height", t)).toBeGreaterThanOrEqual(44);
      expect(R.wert(ok, "width", t)).toBe("100%");
    }
  });

  it("la porte refusee le DIT : curseur interdit et opacite, le motif restant au title de l ecran", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const m = messen(t, b, el("section", ["iv"]), el("footer", ["iv-fuss"]), el("button", ["btn-prim", "iv-ok"], ["disabled"]));
      expect(R.wert(m, "cursor", t)).toBe("not-allowed");
      expect(Number(R.wert(m, "opacity", t))).toBeLessThan(1);
    }
  });

  it("L AVERTISSEMENT SE LIT COMME UN AVERTISSEMENT — dans les DEUX themes", () => {
    for (const t of THEMEN) {
      const m = messen(t, 1280, el("section", ["iv"]), el("footer", ["iv-fuss"]), el("div", ["hint", "iv-warnung"]));
      const fond = R.wert(m, "background", t), encre = R.wert(m, "color", t);
      expect(fond, t).toBe(R.jeton("--st-warn-fl", t));
      expect(encre, t).toBe(R.jeton("--st-warn", t));
      expect(kontrast(encre, fond), t).toBeGreaterThanOrEqual(SEUIL);
      // Le piege paye une fois ici : sur .iv-warnung SEUL, le sombre
      // rendait encore le gris du filet, parce que [data-theme=dark] .hint
      // pese (0,2,0) et une classe seule (0,1,0).
      expect(R.durch(m, "background")).toContain("hint");
    }
    // Au telephone il passe AU-DESSUS des deux boutons de la colonne.
    for (const t of THEMEN) {
      const m = messen(t, 375, el("section", ["iv", "iv-telefon"]), el("footer", ["iv-fuss"]), el("div", ["hint", "iv-warnung"]));
      expect(Number(R.wert(m, "order", t))).toBeLessThan(0);
    }
  });

  it("une colonne de comptes s aligne a droite, en chiffres tabulaires", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      for (const balise of ["td", "th"]) {
        const m = messen(t, b, el("div", ["tbl-wrap"]), el("table", ["tbl", "iv-tbl"]), el(balise, ["num"]));
        expect(R.wert(m, "text-align", t), balise + " " + t + " " + b).toBe("right");
        expect(R.wert(m, "font-variant-numeric", t)).toBe("tabular-nums");
      }
      // La premiere colonne est du TEXTE : elle reste a gauche.
      const txt = messen(t, b, el("div", ["tbl-wrap"]), el("table", ["tbl", "iv-tbl"]), el("td", []));
      expect(R.wert(txt, "text-align", t)).not.toBe("right");
    }
  });

  it("la ligne de total se lit comme un total, et son encre tient 4,5:1 sur son fond", () => {
    for (const t of THEMEN) {
      const m = messen(t, 1280, el("table", ["tbl", "iv-tbl"]), el("tr", ["iv-summe"]), el("td", ["num"]));
      const fond = R.wert(m, "background", t), encre = R.wert(m, "color", t);
      expect(fond, t).toBe(R.jeton("--flaeche-tief", t));
      expect(encre, t).toBe(R.jeton("--tinte", t));
      expect(kontrast(encre, fond), t).toBeGreaterThanOrEqual(SEUIL);
      expect(R.wert(m, "font-weight", t)).toBe(R.jeton("--fw-zahl", t));
    }
  });

  it("la ligne d apercu dit son etat par un filet, et une ligne decidee n est pas un succes", () => {
    const attendu = { offen: "--st-warn", entschieden: "--st-neutral", "iv-dup": "--st-neutral" };
    for (const t of THEMEN) for (const b of BREITEN) {
      for (const [etat, jeton] of Object.entries(attendu)) {
        const m = messen(t, b, el("section", ["iv"]), el("div", ["iv-zeile", etat]));
        expect(R.wert(m, "border-left", t), etat + " " + t).toContain("var(" + jeton + ")");
        // La geometrie reste celle que P0 a normee : une liste qui ne
        // saute pas d une ligne a l autre selon qu elle est decidee.
        expect(R.px(m, "padding-left", t)).toBeGreaterThan(0);
        expect(R.wert(m, "border-radius", t)).not.toBeNull();
      }
    }
  });
});

// ------------------------------------------------------------------
//  29.09.2026, reprise P1 — LES SEPT CLASSES QUE LE BANC DE RENDU A
//  TROUVEES ECRITES ET NON DECLAREES. Les DECLARER ne suffit pas : une
//  regle qui ne resout rien est la meme maladie que la classe absente,
//  avec un nom rassurant en plus. Chacune est donc MESUREE ici, a la
//  place exacte ou l ecran la pose, et chacune porte son temoin.
// ------------------------------------------------------------------
describe("UNIT · les sept classes qui n obtenaient rien (mesure 11)", () => {
  const sdZeile = (cls, feuille) => [el("section", ["sd"]), el("div", ["sd-zeile", cls]), feuille];

  it("une case de contact VIDE cesse de prendre sa gouttiere — et une case pleine la garde", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const vide = messen(t, b, ...sdZeile("sd-kontakt", el("span", ["sd-wert"], ["empty"])));
      const pleine = messen(t, b, ...sdZeile("sd-kontakt", el("span", ["sd-wert"])));
      expect(R.wert(vide, "display", t), t + " " + b).toBe("none");
      expect(R.wert(pleine, "display", t), "une case pleine reste visible").not.toBe("none");
    }
  });

  it("la provenance et la portee ne se coupent plus au milieu d un mot", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      for (const cls of ["sd-quelle", "sd-geltung"]) {
        const m = messen(t, b, el("section", ["sd"]), el("div", ["sd-zeile"]),
          el("span", ["wchip", "slate", cls]));
        expect(R.wert(m, "white-space", t), cls + " " + t + " " + b).toBe("nowrap");
        expect(R.wert(m, "flex", t), cls).toBe("0 0 auto");
      }
    }
  });

  it("…et au telephone elles ne deviennent pas des bandeaux", () => {
    // A cette largeur la ronde d origine passe la ligne en colonne et
    // etire chacun de ses enfants (align-items:stretch). Une pastille de
    // provenance sur 375 px de large se lit comme un titre.
    for (const t of THEMEN) {
      for (const cls of ["sd-quelle", "sd-geltung"]) {
        const m = messen(t, 375, el("section", ["sd", "sd-telefon"]), el("div", ["sd-zeile"]),
          el("span", ["wchip", "slate", cls]));
        expect(R.wert(m, "align-self", t), cls + " " + t).toBe("flex-start");
        expect(R.wert(m, "width", t), cls + " " + t).toBe("auto");
      }
      // TEMOIN : au bureau, la regle du telephone ne s applique pas.
      const large = messen(t, 1280, el("section", ["sd"]), el("div", ["sd-zeile"]),
        el("span", ["wchip", "slate", "sd-quelle"]));
      expect(R.wert(large, "align-self", t)).toBeNull();
    }
  });

  it("l heure et la personne d une Einweisung se lisent comme des notes, pas comme le statut", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const m = messen(t, b, ...sdZeile("sd-einweisung", el("span", ["sd-wert"])));
      // La mesure est en PIXELS, pas en nom de jeton : la feuille cite
      // --t-klein, qui cite --fs-sm, et comparer des noms ferait rougir une
      // regle qui gagne pourtant la cascade. Ce qui compte est que la note
      // soit plus petite que le texte de la meme ligne, et de combien.
      const taille = (v) => {
        const n = /^var\((--fs-[\w-]+)\)$/.exec(String(v).trim());
        return n ? FS_SKALA[n[1]] : null;
      };
      expect(R.durch(m, "font-size"), t + " " + b).toBe(".sd-einweisung .sd-wert");
      const note = taille(R.wert(m, "font-size", t));
      const texte = taille(R.wert(messen(t, b, ...sdZeile("sd-kontakt", el("span", ["sd-wert"]))),
        "font-size", t));
      expect(note, t + " " + b + " : la note doit etre mesurable").toBeGreaterThan(0);
      expect(texte, t + " " + b + " : le texte aussi").toBeGreaterThan(0);
      expect(note, t + " " + b + " note " + note + " px vs texte " + texte + " px").toBeLessThan(texte);
      // …et elles restent LISIBLES : une note n est pas un texte efface.
      const fond = R.wert(messen(t, b, el("section", ["sd"])), "background", t);
      const encre = R.wert(m, "color", t);
      expect(HEX_SEUL.test(fond) && HEX_SEUL.test(encre),
        t + " fond " + fond + " encre " + encre).toBe(true);
      expect(kontrast(encre, fond), t + " " + encre + " sur " + fond).toBeGreaterThanOrEqual(SEUIL);
    }
  });

  it("les trois choix d une propriete gardent leur taille, quelle que soit la societe", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const m = messen(t, b, ...sdZeile("sd-eigentum", el("button", ["chip-pick"])));
      expect(R.wert(m, "flex", t), t + " " + b).toBe("0 0 auto");
    }
  });

  it("l auteur et l heure d une remarque tiennent sur une ligne", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const m = messen(t, b, ...sdZeile("sd-bemerkung", el("span", ["sd-wert", "sd-mini"])));
      expect(R.wert(m, "white-space", t), t + " " + b).toBe("nowrap");
      expect(R.wert(m, "flex", t)).toBe("0 0 auto");
    }
  });

  it("« Ignorieren » prend le bout de la ligne au bureau, et rien au telephone", () => {
    for (const t of THEMEN) {
      const bureau = messen(t, 1280, el("section", ["iv"]), el("div", ["iv-zeile"]),
        el("div", ["iv-ziele"]), el("button", ["chip-pick", "iv-ignorieren"]));
      expect(R.wert(bureau, "margin-inline-start", t), t).toBe("auto");
      // Au telephone les sept boutons sont deja en colonne : une marge
      // automatique n y separe plus rien, elle decalerait sans rien dire.
      const tel = messen(t, 375, el("section", ["iv", "iv-telefon"]), el("div", ["iv-zeile"]),
        el("div", ["iv-ziele"]), el("button", ["chip-pick", "iv-ignorieren"]));
      expect(R.wert(tel, "margin-inline-start", t), t).toBe("0");
      // TEMOIN : un bouton de cible ORDINAIRE n a jamais cette marge.
      const autre = messen(t, 1280, el("section", ["iv"]), el("div", ["iv-zeile"]),
        el("div", ["iv-ziele"]), el("button", ["chip-pick"]));
      expect(R.wert(autre, "margin-inline-start", t)).toBeNull();
    }
  });

  it("l erreur de l Import-Vorschau se lit comme celle du panneau, dans les deux themes", () => {
    const lus = {};
    for (const t of THEMEN) {
      const m = messen(t, 1280, el("section", ["iv"]), el("div", ["iv-fehler"]));
      const fond = R.wert(m, "background", t);
      const encre = R.wert(m, "color", t);
      expect(HEX_SEUL.test(fond) && HEX_SEUL.test(encre), t).toBe(true);
      expect(kontrast(encre, fond), t + " " + encre + " sur " + fond).toBeGreaterThanOrEqual(SEUIL);
      expect(R.wert(m, "border-left", t)).toContain("var(--st-gefahr)");
      lus[t] = fond + "/" + encre;
    }
    // Le theme traverse : les deux lectures DIFFERENT. C est tout le
    // defaut que .sd-fehler portait, et .iv-fehler ne doit pas le reprendre.
    expect(lus.hell).not.toBe(lus.dunkel);
  });
});

describe("UNIT · ecrans 4 et 5 — Material, ses Box, et la table des Kombinationen", () => {
  it("un chiffre se lit en chiffres tabulaires : Box, Menge et code de Kombination", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const m = messen(t, b, el("table", ["k2-team", "k2-mat"]), el("td", []), el("input", ["k2-in", "cell", "mat-mg"]));
      expect(R.wert(m, "font-variant-numeric", t), t + " " + b).toBe("tabular-nums");
      expect(R.wert(m, "text-align", t)).toBe("right");
    }
  });

  // 30.09.2026 · P5 — L INTEGRATEUR A AGI, ET LE CAS CHANGE DE SENS.
  // P1 avait ecrit ces deux regles d avance et mesure qu elles ne valaient
  // RIEN tant que le JSX ne bougeait pas : la table de Material n etait pas
  // une `.tbl` et n avait aucune classe `num`, et le lien de la bande portait
  // `style={{marginLeft:"auto"}}` en ligne, qui bat toute regle de feuille
  // qui ne crie pas. Les deux gestes sont faits (rapport P1, points C3 et
  // C4). Le cas ne mesure donc plus « elles ne changent rien » mais
  // « elles agissent » — et il garde son ecart temoin, sans quoi il ne
  // dirait plus s il mesure quelque chose.
  it("les deux regles que P1 attendait AGISSENT : le JSX a ete change", () => {
    for (const t of THEMEN) {
      // 1 · l en-tete numerique de la table de Material, qui n est pas .tbl.
      for (const balise of ["td", "th"]) {
        const m = messen(t, 1280, el("table", ["k2-team", "k2-mat"]), el(balise, ["num"]));
        expect(R.wert(m, "text-align", t), balise).toBe("right");
        expect(R.durch(m, "text-align")).toContain("k2-mat");
      }
      // …et sans la classe, l en-tete reste bien a gauche : c est L ECART que
      // la classe `num` repare, et c est le temoin de l instrument — sans lui
      // un resolveur qui rendrait « right » partout serait vert pour rien.
      const sans = messen(t, 1280, el("table", ["k2-team", "k2-mat"]), el("th", []));
      expect(R.wert(sans, "text-align", t)).toBe("left");
      // 2 · la marge du lien de la bande, que la feuille gouverne desormais
      // seule : a droite au bureau, a zero et pleine largeur au pouce.
      const l = messen(t, 1280, el("div", ["k2-strip", "k2-zusatz"]), el("button", ["linkbtn"]));
      expect(R.wert(l, "margin-left", t)).toBe("auto");
      const tel = messen(t, 375, el("div", ["k2-strip", "k2-zusatz"]), el("button", ["linkbtn"]));
      expect(R.px(tel, "margin-left", t)).toBe(0);
    }
    const app = quelle();
    const i = app.indexOf('className="k2-strip k2-zusatz"');
    const bande = app.slice(i, app.indexOf('className="k2-team k2-mat"', i));
    // LE STYLE EN LIGNE EST PARTI. Tant qu il etait la, la regle de telephone
    // n avait aucun effet : un style en ligne l emporte sur toute regle de
    // feuille qui ne crie pas, et ce bloc ne crie jamais.
    expect(bande, "le style en ligne est revenu : la regle de telephone redevient muette")
      .not.toContain('style={{marginLeft:"auto"}}');
    // …et la bande porte son ancre, sans quoi la recette du registre viserait
    // un nom de classe au lieu d un point nomme (clause 232).
    expect(bande).toContain('data-anker="wochenplan.zelle.zusatz"');
    expect(bande).toContain('data-anker="wochenplan.zelle.zusatz.detail"');
    // La table de Material porte bien ses trois colonnes de nombres.
    const j = app.indexOf('className="k2-team k2-mat"');
    const mat = app.slice(j, app.indexOf("</table>", j) + 9);
    expect(mat).toContain('<th className="num">{tt("Menge")}</th>');
    expect(mat).toContain('<th className="num">{tt("Einheit")}</th>');
    expect(mat).toContain('<th className="num">{tt("Box")}</th>');
  });

  it("la legende de la position prend sa ligne et sa taille — elle etait collee a la valeur", () => {
    for (const t of THEMEN) for (const b of BREITEN) {
      const m = messen(t, b, el("div", ["k2-teamwrap"]), el("table", ["k2-team", "k2-mat"]), el("td", []), el("span", ["fns"]));
      expect(R.wert(m, "display", t), t + " " + b).toBe("block");
      expect(R.wert(m, "font-size", t)).toBe(R.jeton("--t-klein", t));
      expect(R.wert(m, "font-variant-numeric", t)).toBe("tabular-nums");
    }
  });

  it("la legende reste lisible sur la surface de sa cellule, dans les deux themes", () => {
    for (const t of THEMEN) {
      const m = messen(t, 1280, el("div", ["k2-teamwrap"]), el("table", ["k2-team", "k2-mat"]), el("td", []), el("span", ["fns"]));
      const encre = R.wert(m, "color", t);
      const fond = R.jeton("--flaeche", t);
      expect(kontrast(encre, fond), t + " " + encre + " sur " + fond).toBeGreaterThanOrEqual(SEUIL);
    }
  });

  it("le bouton qui SUPPRIME repond avant le clic, et prend le pouce au telephone", () => {
    for (const t of THEMEN) {
      for (const hote of [["tbl"], ["k2-team", "k2-mat"]]) {
        const tel = messen(t, 375, el("table", hote), el("td", ["c"]), el("button", ["edp-del"]));
        expect(R.px(tel, "min-height", t), hote.join(".") + " " + t).toBeGreaterThanOrEqual(44);
        expect(R.px(tel, "min-width", t)).toBeGreaterThanOrEqual(44);
        const bur = messen(t, 1280, el("table", hote), el("td", ["c"]), el("button", ["edp-del"]));
        expect(R.px(bur, "min-height", t)).toBeGreaterThanOrEqual(32);
        const surv = messen(t, 1280, el("table", hote), el("td", ["c"]), el("button", ["edp-del"], ["hover"]));
        expect(R.wert(surv, "background", t)).toBe(R.jeton("--st-gefahr-fl", t));
        const foc = messen(t, 1280, el("table", hote), el("td", ["c"]), el("button", ["edp-del"], ["focus-visible"]));
        expect(R.wert(foc, "outline", t)).toContain("var(--fokus)");
      }
    }
  });

  it("l encre de ce bouton tient 4,5:1 AU REPOS ET AU SURVOL, dans les deux themes", () => {
    // Le defaut que ce cas a trouve : .edp-del ecrivait son rouge en dur et
    // n avait aucune regle sombre. En theme sombre le resolveur lisait 2,45:1
    // au repos sur la surface d une carte et 2,49:1 sur le fond de survol :
    // la croix qui SUPPRIME une ligne etait presque invisible, et le survol
    // ajoute par P1 l aurait achevee. L encre vient donc du jeton elle aussi.
    for (const t of THEMEN) {
      const repos = messen(t, 1280, el("table", ["tbl"]), el("td", ["c"]), el("button", ["edp-del"]));
      const encre = R.wert(repos, "color", t);
      expect(encre, t).toBe(R.jeton("--st-gefahr", t));
      expect(kontrast(encre, R.jeton("--flaeche", t)), t + " au repos").toBeGreaterThanOrEqual(SEUIL);
      const surv = messen(t, 1280, el("table", ["tbl"]), el("td", ["c"]), el("button", ["edp-del"], ["hover"]));
      const fond = R.wert(surv, "background", t), encreS = R.wert(surv, "color", t);
      expect(HEX_SEUL.test(fond) && HEX_SEUL.test(encreS), t + " " + fond + " " + encreS).toBe(true);
      expect(kontrast(encreS, fond), t + " au survol").toBeGreaterThanOrEqual(SEUIL);
    }
  });

  it("la case a cocher d une table de saisie est une cible, et elle porte l or de la maison", () => {
    for (const t of THEMEN) {
      const tel = messen(t, 375, el("table", ["tbl"]), el("td", ["c"]), el("input", [], [], { type: "checkbox" }));
      expect(R.px(tel, "width", t), t).toBeGreaterThanOrEqual(24);
      expect(R.px(tel, "height", t)).toBeGreaterThanOrEqual(24);
      const bur = messen(t, 1280, el("table", ["tbl"]), el("td", ["c"]), el("input", [], [], { type: "checkbox" }));
      expect(R.px(bur, "width", t)).toBeGreaterThanOrEqual(20);
      expect(R.wert(bur, "accent-color", t)).toBe(R.jeton("--akzent", t));
      const foc = messen(t, 1280, el("table", ["tbl"]), el("td", ["c"]), el("input", ["x"], ["focus-visible"], { type: "checkbox" }));
      expect(R.wert(foc, "outline", t)).toContain("var(--fokus)");
    }
  });
});

describe("UNIT · temoins positifs — chaque garde sait encore dire non", () => {
  // Feuille INVENTEE pour ce banc. Elle ne decrit aucun ecran de la maison.
  const FAUX = `:root{--x:#FFFFFF;--y:#EEEEEE}
    .temoin{background:var(--x);color:var(--y);flex-wrap:nowrap;min-height:20px}
    .temoin-collant{position:static}
    @media(max-width:430px){.temoin{min-height:30px}}`;
  const F = resolveur(FAUX);
  const fpile = (...els) => [HTML, INHALT, ...els];

  it("le resolveur voit bien un repli ABSENT la ou il en manque un", () => {
    const m = F.rechnen(fpile(el("div", ["temoin"])), { thema: "hell", breite: 1280 });
    expect(F.wert(m, "flex-wrap", "hell")).toBe("nowrap");
  });

  it("le resolveur voit bien une cible SOUS 44 px, et la voit grandir au telephone", () => {
    const bur = F.rechnen(fpile(el("div", ["temoin"])), { thema: "hell", breite: 1280 });
    expect(F.px(bur, "min-height", "hell")).toBe(20);
    const tel = F.rechnen(fpile(el("div", ["temoin"])), { thema: "hell", breite: 375 });
    expect(F.px(tel, "min-height", "hell")).toBe(30);
    expect(F.px(tel, "min-height", "hell")).toBeLessThan(44);
  });

  it("le calcul de contraste CONDAMNE bien un couple illisible", () => {
    const m = F.rechnen(fpile(el("div", ["temoin"])), { thema: "hell", breite: 1280 });
    const r = kontrast(F.wert(m, "color", "hell"), F.wert(m, "background", "hell"));
    expect(r).toBeLessThan(SEUIL);
  });

  it("le resolveur voit bien un en-tete qui NE colle PAS", () => {
    const m = F.rechnen(fpile(el("div", ["temoin-collant"])), { thema: "hell", breite: 375 });
    expect(F.wert(m, "position", "hell")).toBe("static");
    expect(F.wert(m, "position", "hell")).not.toBe("sticky");
  });
});

// ------------------------------------------------------------------
//  ETAGE 2 — KETTE : les ecrans portent vraiment ces classes.
//  Une regle juste sur un selecteur que personne n ecrit ne dessine rien.
// ------------------------------------------------------------------
describe("KETTE · les ecrans de ce lot portent vraiment les classes raffinees", () => {
  const APP = quelle();
  const SD = lire("modules/einsatzsteuerung/components/SchichtDetail.jsx");
  const IV = lire("modules/einsatzsteuerung/components/ImportVorschau.jsx");

  it("la cellule du Wochenplan porte bien .k2-strip .k2-zusatz, avec son lien vers le panneau", () => {
    expect(APP).toContain('className="k2-strip k2-zusatz"');
    const i = APP.indexOf('className="k2-strip k2-zusatz"');
    const bloc = APP.slice(i, APP.indexOf('className="k2-team k2-mat"', i));
    expect(bloc).toContain('className="linkbtn"');
    expect(bloc).toContain('className="k2-ic"');
    expect(bloc).toContain('className="fns"');
    // Les badges viennent du MODULE, pas d une seconde regle ecrite ici.
    expect(bloc).toContain("setZDetail");
    expect(APP).toContain("zusatzZusammenfassen(D.z)");
  });

  it("aucune pastille de cette bande ne dit un etat par la couleur d un BOUTON (4B.6)", () => {
    const i = APP.indexOf('className="k2-strip k2-zusatz"');
    const bloc = APP.slice(i, APP.indexOf('className="k2-team k2-mat"', i));
    // Le seul bouton de la bande est le lien du panneau, et sa classe ne
    // porte aucun ton : les tons vivent sur les .wchip.
    const boutons = [...bloc.matchAll(/<button[^>]*className="([^"]*)"/g)].map((m) => m[1]);
    expect(boutons.length).toBeGreaterThan(0);
    for (const c of boutons) {
      expect(/\b(green|amber|red|blue|slate)\b/.test(c), "bouton porteur d un ton : " + c).toBe(false);
    }
  });

  it("le Schicht-Detail porte bien l en-tete, la croix et le bloc d erreur raffines", () => {
    for (const k of ['className="sd-kopf"', 'className="sd-x"', 'className="sd-fehler"', 'className="sd-kopf-sub"']) {
      expect(SD, k).toContain(k);
    }
    // La croix DIT ce qu elle fait, au title comme a l etiquette.
    const i = SD.indexOf('className="sd-x"');
    expect(bisElementende(SD, i)).toContain("title=");
  });

  it("l Import-Vorschau porte bien son pied, son avertissement et ses quatre colonnes de comptes", () => {
    expect(IV).toContain('className="iv-fuss"');
    expect(IV).toContain('className="hint iv-warnung"');
    expect(IV).toContain('className="btn-prim iv-ok"');
    // Quatre comptes par ligne de semaine, quatre pour le total, quatre en-tetes.
    expect((IV.match(/className="num"/g) || []).length).toBe(12);
    // La premiere colonne reste du texte : elle ne porte PAS la classe.
    expect(IV).toContain("<td>{w.tag}</td>");
    expect(IV).toContain('<td>{tt("Gesamt")}</td>');
  });

  it("la porte de l Import-Vorschau dit POURQUOI elle refuse — le CSS ne peut pas poser ce title", () => {
    const i = IV.indexOf('className="btn-prim iv-ok"');
    const bloc = bisElementende(IV, i);
    expect(bloc).toContain("disabled={!bereit}");
    // 29.09.2026, reprise P1 — LE MOTIF A TROIS BRANCHES, ET C EST POUR CELA
    // QU IL A UN NOM. Ce cas exigeait la forme litterale
    // `title={!bereit ? tt(…)`. Elle ne valait que tant qu il n y avait
    // qu un seul refus possible. Le banc de rendu du meme jour a montre
    // qu il y en avait trois — lecture en vol, lecture absente, cellules
    // encore ouvertes — et que la porte s ouvrait sur les deux premiers.
    // Le motif vit donc dans `grund`, calcule une fois et rendu AU title
    // ET a l ecran, pour qu on ne puisse pas les faire diverger. La garde
    // ne s affaiblit pas : elle exige toujours que le title soit
    // conditionne par le refus, elle exige EN PLUS que les trois branches
    // du motif viennent du dictionnaire, et le banc de rendu mesure
    // desormais la phrase elle-meme, ce que ce cas-ci n a jamais su faire.
    expect(bloc).toMatch(/title=\{!bereit \? grund : ""\}/);
    // Et le motif est une phrase du dictionnaire, pas une chaine nue.
    expect(bloc).not.toMatch(/title="[^"]+"/);
    const debut = IV.indexOf("const grund =");
    expect(debut, "le motif nomme doit exister").toBeGreaterThan(-1);
    const g = IV.slice(debut, IV.indexOf(";", IV.indexOf("Erst entscheiden", debut)));
    // QUATRE refus, quatre phrases : lecture ratee, lecture en vol,
    // lecture absente, cellules encore ouvertes. Le compte est exact et
    // non « au moins » : une branche ajoutee sans phrase, ou une phrase
    // ajoutee sans branche, doit faire rougir ce cas.
    expect((g.match(/tt\(/g) || []).length,
      "cinq refus, cinq phrases du dictionnaire (01.10 : le classeur lu et VIDE est le cinquieme) : " + g).toBe(5);
    expect((g.match(/\?/g) || []).length, "cinq refus, quatre questions").toBe(4);
    expect(g, "aucune branche du motif ne rend une chaine nue")
      .not.toMatch(/[?:]\s*"/);
  });

  it("Material porte bien .k2-mat, ses champs .mat-mg et la legende .fns de la position", () => {
    expect(APP).toContain('className="k2-team k2-mat"');
    expect(APP).toContain('className="k2-in cell mat-mg"');
    const i = APP.indexOf('className="k2-team k2-mat"');
    // 16.10.2026 : la colonne « Woche » (Vorhaltung/taeglich) a allonge la
    // table — une fenetre en chiffres (5200) est une dette ; la borne se
    // derive du contenu : la fin de la table elle-meme.
    const bloc = APP.slice(i, APP.indexOf("</table>", i) + "</table>".length);
    expect(bloc).toContain('boxWort:tt("Box")');
    expect(bloc).toContain('className="fns"');
    expect(bloc).toContain('className="edp-del"');
  });

  it("la Box reste vide hors ATWS — un zero grise serait un fait invente (n 450)", () => {
    const i = APP.indexOf('className="k2-team k2-mat"');
    // 16.10.2026 : la colonne « Woche » (Vorhaltung/taeglich) a allonge la
    // table — une fenetre en chiffres (5200) est une dette ; la borne se
    // derive du contenu : la fin de la table elle-meme.
    const bloc = APP.slice(i, APP.indexOf("</table>", i) + "</table>".length);
    // Le champ n EXISTE que pour un ATWS, et l alternative est null : ni un
    // zero grise, ni un tiret. Une absence est une question, pas un fait.
    //
    // 30.09.2026 · W5 (clause 249) — CE CAS EPINGLAIT LE COMPOSANT, PAS LA
    // REGLE. Il cherchait « istAtws(m)?<input » ; la Box est passee a
    // `GeduldigesFeld`, qui attend la fin du mot avant de juger, et le cas
    // est devenu rouge sans qu une seule regle ait bouge. Ce qui compte est
    // la CONDITION et son alternative, quel que soit le champ.
    const j = bloc.indexOf("istAtws(m)?<");
    expect(j, "le champ de Box n est plus conditionne a istAtws").toBeGreaterThan(-1);
    const cellule = bloc.slice(j, bloc.indexOf("</td>", j));
    expect(cellule, "et c est bien une SAISIE, pas un texte")
      .toMatch(/istAtws\(m\)\?<(input|GeduldigesFeld|StabilesFeld)\b/);
    expect(cellule).toContain('className="k2-in cell mat-mg"');
    expect(cellule).toContain('inputMode="numeric"');
    // L alternative de la condition est `null`, et rien d autre : ni 0, ni
    // un tiret, ni une chaine vide qui se lirait comme une valeur.
    expect(cellule).toContain("/>:null");
    expect(cellule).not.toMatch(/\/>:\s*(0\b|"|'|<)/);
  });

  it("la section Kombinationen porte bien sa table, ses codes et son bouton de suppression", () => {
    const i = APP.indexOf("KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR");
    expect(i).toBeGreaterThan(-1);
    // 01.10.2026 · Wortlaut 331 : la section se borne par la section SUIVANTE,
    // plus par un nombre de signes. La fenêtre de 5 200 signes a rougi le jour
    // où la case « Aktiv » a reçu son étiquette et trois lignes de commentaire :
    // un banc pince un FAIT, jamais une position.
    const fin = APP.indexOf("KUNDEN — LNW-TYP, ROLLENCODES, PERIODIZITÄT", i);
    expect(fin, "la section suivante sert de borne : son titre a disparu").toBeGreaterThan(i);
    const bloc = APP.slice(i, fin);
    expect(bloc).toContain('className="inp cell mat-mg"');
    expect(bloc).toContain('className="edp-del"');
    expect(bloc).toContain('type="checkbox"');
    // Le refus porte SON motif, et le verdict se lit dans une pastille.
    expect(bloc).toContain('className="wchip red"');
    expect(bloc).toContain("title={tt(g.text)}");
  });

  it("les deux panneaux vivent DANS une modale — c est elle qui porte le defilement", () => {
    // Un position:sticky sans conteneur de defilement ne colle a rien, et un
    // banc qui ne mesurerait que le sticky serait vert pour un en-tete qui
    // part avec le texte. Les deux se mesurent ENSEMBLE (DESIGN-PREMIUM 5).
    for (const [src, cls] of [[SD, "sd"], [IV, "iv"]]) {
      expect(src).toContain('className={"' + cls);
    }
    for (const ancre of ["<ImportVorschau", "<SchichtDetail"]) {
      const i = APP.indexOf(ancre);
      expect(i, ancre + " n est plus monte").toBeGreaterThan(-1);
      // Les deux vivent sous .modal-bg > .modal.modal-weit > .modal-b.
      // 30.09.2026 · P5 : la fenetre passe de 700 a 2000 caracteres. Elle ne
      // mesurait pas une distance, elle cherchait trois enveloppes ; le
      // commentaire qui explique le « ||[] » retire (point C1 du rapport P1)
      // les avait poussees dehors, et le cas rougissait pour du texte.
      const avant = APP.slice(Math.max(0, i - 2000), i);
      expect(avant, ancre).toContain('className="modal-bg');
      expect(avant, ancre).toContain('className="modal modal-weit"');
      expect(avant, ancre).toContain('className="modal-b"');
    }
  });

  it("ce conteneur de defilement EXISTE vraiment, aux deux largeurs — sinon rien ne colle", () => {
    const bg = el("div", ["modal-bg"]);
    const modal = el("div", ["modal", "modal-weit"]);
    const corps = el("div", ["modal-b"]);
    for (const t of THEMEN) {
      // Sur ordinateur, c est la modale elle-meme qui defile, et sa hauteur
      // est bornee : sans borne, rien ne depasse et rien ne colle.
      const m = messen(t, 1280, bg, modal);
      expect(R.wert(m, "overflow-y", t), t).toBe("auto");
      expect(R.wert(m, "max-height", t)).not.toBeNull();
      // Au telephone, c est le CORPS qui devient le scrollport : la modale
      // passe en colonne bornee et le corps prend overflow-y avec min-height:0.
      const c = messen(t, 375, bg, modal, corps);
      expect(R.wert(c, "overflow-y", t), t).toBe("auto");
      expect(R.px(c, "min-height", t)).toBe(0);
      expect(R.wert(messen(t, 375, bg, modal), "max-height", t)).not.toBeNull();
      // Et le pied colle bien DANS cette chaine-la, pas seulement isole.
      const f = messen(t, 375, bg, modal, corps, el("section", ["iv", "iv-telefon"]), el("footer", ["iv-fuss"]));
      expect(R.wert(f, "position", t), t).toBe("sticky");
      const k = messen(t, 375, bg, modal, corps, el("section", ["sd", "sd-telefon"]), el("header", ["sd-kopf"]));
      expect(R.wert(k, "position", t), t).toBe("sticky");
    }
  });

  it("aucun ancetre de ces panneaux ne pose transform ni filter (n 301, n 438)", () => {
    // Un transform ou un filter sur un ancetre recadre un position:fixed et
    // deplace le referentiel d un sticky. La maison a paye ce piege deux fois.
    // CE QUI EST BIEN LA, ET QUI NE COMPTE PAS : .modal-bg porte un
    // backdrop-filter. Il recadre un position:fixed, comme transform ; il ne
    // touche PAS au scrollport d un sticky, et aucune piece de ce lot n est
    // en fixed. C est mesure ici plutot que suppose.
    for (const t of THEMEN) {
      expect(R.wert(messen(t, 1280, el("div", ["modal-bg"])), "backdrop-filter", t)).toContain("blur");
    }
    for (const t of THEMEN) for (const b of BREITEN) {
      for (const anc of [[el("div", ["modal-bg"])],
        [el("div", ["modal-bg"]), el("div", ["modal", "modal-weit"])],
        [el("div", ["modal-bg"]), el("div", ["modal", "modal-weit"]), el("div", ["modal-b"])]]) {
        const m = messen(t, b, ...anc);
        const nom = anc[anc.length - 1].classes.join(".");
        expect(R.wert(m, "transform", t), nom + " " + t + " " + b).toBeNull();
        expect(R.wert(m, "filter", t), nom + " " + t + " " + b).toBeNull();
      }
    }
  });

  it("chaque classe ecrite par ces ecrans est declaree dans la feuille — aucune ne dessine dans le vide", () => {
    const attendues = [
      "k2-zusatz", "k2-strip", "k2-ic", "linkbtn", "fns",
      "sd-kopf", "sd-kopf-sub", "sd-x", "sd-fehler", "sd-sek", "sd-sek-h", "sd-zeile",
      "iv-kopf", "iv-kopf-sub", "iv-fuss", "iv-warnung", "iv-ok", "iv-summe", "iv-tbl",
      "iv-zeile", "iv-dup", "iv-offen", "iv-leer",
      "k2-mat", "mat-mg", "edp-del", "num",
    ];
    const absentes = attendues.filter((k) => !new RegExp("\\." + k + "(?![a-z0-9-])").test(css));
    expect(absentes).toEqual([]);
  });
});
