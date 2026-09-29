// ============================================================
//  Z2 · LE RENDU — BUREAU ET TÉLÉPHONE, DEUX THÈMES.
//  29.09.2026 · clause 228 du Wortlaut, section 4C du concept :
//  « tout écran livré ou touché est mobile responsive ET raffiné sur
//  ordinateur, dans le langage docs/DESIGN-PREMIUM.md et ses jetons ».
//
//  CE QUE CE BANC MESURE, ET COMMENT.
//
//  Deux instruments, et aucun n'est un navigateur :
//   · LA CASCADE HORS LIGNE (`src/__tests__/_kaskade.js`) résout, pour un
//     élément décrit par sa chaîne d'ancêtres, la valeur GAGNANTE de chaque
//     propriété — à 375 et à 1280 px, en clair et en sombre. C'est un calcul
//     de spécificité et d'ordre, pas un rendu.
//   · LA LECTURE DU JSX, pour ce que le CSS ne peut pas porter : les ancres
//     stables, le `title` de tout contrôle qui refuse (S38), les pastilles
//     qui portent le statut, les textes passés par `tt()`.
//
//  CE QU'IL NE PEUT PAS PROUVER, ET QUI RESTE DÛ À L'ŒIL : qu'un texte tient
//  dans sa boîte, qu'un alignement est juste, qu'un écran est beau. Un banc
//  n'est pas un navigateur ([[banc-nest-pas-navigateur]]), et la preuve
//  d'écran du sweep premium reste due.
//
//  CHAQUE GARDE PORTE SON TÉMOIN POSITIF : une preuve qu'elle sait encore
//  dire non. Sans lui, une garde qui ne mesure plus rien reste verte.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { resolveur, ohneKommentare, HEX_SEUL } from "../../../__tests__/_kaskade.js";

const SRC = path.resolve(process.cwd(), "src");
const JSX = fs.readFileSync(path.join(SRC, "modules/zeitbefund/components/Zeiterfassung.jsx"), "utf8");
const R = resolveur(css);

// L'ÉCRAN EST IMPORTÉ POUR DE VRAI, et il l'est AU NIVEAU DU FICHIER.
//
// Une lecture de texte ne dit rien d'un import qui n'existe pas : le banc
// resterait vert et l'écran tomberait au premier chargement. Cet import-là
// résout tout son graphe de modules, et le paie au moment de la collecte —
// dans un `it()`, l'arbre entier serait facturé aux 20 secondes du premier
// essai ([[le-chargement-se-paie-avant-la-montre]]).
const SCHIRM = await import("../components/Zeiterfassung.jsx");

/** Le bloc de Z2, isolé par ses deux ancres. Tout ce que ce banc reproche à
 *  « mon bloc » se lit ici, jamais dans la feuille entière : les 1 765
 *  couleurs littérales d'avant P0 ne sont pas de ce lot. On recule jusqu'au
 *  `/*` qui ouvre l'en-tête, sinon `ohneKommentare` ne peut plus le retirer
 *  et le banc lirait les mots du commentaire comme des règles. */
const BLOC = (() => {
  const a = css.indexOf("== ANKER-Z2-ZEITERFASSUNG ==");
  const b = css.indexOf("---- fin ANKER-Z2-ZEITERFASSUNG ----");
  if (!(a > -1 && b > a)) return "";
  const debut = css.lastIndexOf("/*", a);
  return css.slice(debut > -1 ? debut : a, b);
})();

const HTML = { tag: "html", classes: [], attrs: {} };
const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
const wurzel = (thema) => (thema === "dunkel" ? HTML_D : HTML);
const INHALT = { tag: "main", classes: ["content"], attrs: {} };
const el = (tag, ...classes) => ({ tag, classes, attrs: {} });
const messen = (thema, breite, ...els) =>
  R.rechnen([wurzel(thema), INHALT, ...els], { thema, breite });

const THEMEN = ["hell", "dunkel"];
const ZE = el("div", "ze");

// ============================================================
//  ⓪ LE BLOC EXISTE, ET IL EST BORNÉ.
// ============================================================
describe("Z2 ⓪ le bloc de styles est nommé, fermé, et il ne pose aucun jeton", () => {
  it("les deux ancres encadrent un bloc non vide", () => {
    expect(css.includes("== ANKER-Z2-ZEITERFASSUNG =="), "ancre d ouverture").toBe(true);
    expect(css.includes("---- fin ANKER-Z2-ZEITERFASSUNG ----"), "ancre de fermeture").toBe(true);
    expect(BLOC.length).toBeGreaterThan(1000);
    // TÉMOIN POSITIF : le découpage sait rater. Une ancre absente rend "".
    const faux = (() => {
      const a = css.indexOf("== ANKER-Z2-NEXISTE-PAS ==");
      return a > -1 ? "trouvé" : "";
    })();
    expect(faux).toBe("");
  });

  it("aucune couleur littérale, aucun !important neuf, aucun outline:none", () => {
    const regles = ohneKommentare(BLOC);
    expect(regles.match(/#[0-9a-fA-F]{3,8}\b/g) || [], "couleurs en dur").toEqual([]);
    expect(regles.match(/!important/g) || [], "le plafond de 105 ne monte pas").toEqual([]);
    expect(regles.match(/outline\s*:\s*none/g) || [], "jamais un focus retiré").toEqual([]);
    // Aucun dégradé décoratif neuf (plafond de 182, DESIGN-PREMIUM §8.4).
    expect(regles.match(/linear-gradient|radial-gradient/g) || []).toEqual([]);
    // TÉMOIN POSITIF : la mesure sait compter quand il y en a.
    expect((ohneKommentare("a{color:#ABCDEF}").match(/#[0-9a-fA-F]{3,8}\b/g) || []).length).toBe(1);
  });

  it("il ne DÉCLARE aucun jeton — un seul agent écrit les jetons (P0)", () => {
    const regles = ohneKommentare(BLOC);
    // Une DÉCLARATION de jeton, c'est `--x:` en début de déclaration ; une
    // CITATION, c'est `var(--x)`. Le bloc n'a que des citations.
    const decl = regles.match(/(^|[;{])\s*--[\w-]+\s*:/g) || [];
    expect(decl, "aucune déclaration de jeton").toEqual([]);
    expect((regles.match(/var\(--[\w-]+\)/g) || []).length, "mais beaucoup de citations")
      .toBeGreaterThan(50);
    // TÉMOIN POSITIF.
    expect((":root{--zz:1px}".match(/(^|[;{])\s*--[\w-]+\s*:/g) || []).length).toBe(1);
  });
});

// ============================================================
//  ① LE TÉLÉPHONE — UNE COLONNE, 44 PX, ZONES SÛRES.
// ============================================================
describe("Z2 ① sous 430 px : une personne par carte, 44 px, rien qui déborde", () => {
  it("le tableau se replie en cartes et son en-tête sort du flux", () => {
    for (const thema of THEMEN) {
      const ligne = messen(thema, 375, ZE, el("div", "tbl-wrap", "ze-tbl-wrap"),
        el("table", "tbl", "ze-tbl"), el("tr", "ze-zeile"));
      expect(R.wert(ligne, "display", thema), `tr à 375 px (${thema})`).toBe("block");
      const tete = messen(thema, 375, ZE, el("div", "tbl-wrap", "ze-tbl-wrap"),
        el("table", "tbl", "ze-tbl"), el("thead"));
      expect(R.wert(tete, "position", thema), `thead à 375 px (${thema})`).toBe("absolute");
    }
    // …et au bureau, le tableau reste un tableau.
    const bureau = messen("hell", 1280, ZE, el("div", "tbl-wrap", "ze-tbl-wrap"),
      el("table", "tbl", "ze-tbl"), el("tr", "ze-zeile"));
    expect(R.wert(bureau, "display", "hell"), "tr à 1280 px").not.toBe("block");
  });

  it("chaque cellule repliée porte son intitulé — sinon la carte est illisible", () => {
    const m = messen("hell", 375, ZE, el("div", "tbl-wrap", "ze-tbl-wrap"),
      el("table", "tbl", "ze-tbl"), el("tr", "ze-zeile"),
      { tag: "td", classes: [], attrs: { "data-label": "Ist" } });
    expect(R.durch(m, "display"), "la règle des cellules repliées gagne").toBeTruthy();
    // L'intitulé vient de `data-label`, et le JSX le pose sur chaque cellule.
    const cellules = JSX.match(/<td[^>]*data-label=/g) || [];
    expect(cellules.length, "une étiquette par cellule").toBeGreaterThanOrEqual(6);
    expect(ohneKommentare(BLOC)).toContain("content:attr(data-label)");
  });

  it("les cibles atteignent 44 px, et le filtre prend toute la largeur", () => {
    for (const thema of THEMEN) {
      const f = messen(thema, 375, ZE, el("div", "ze-filter"), el("button", "ze-f"));
      expect(R.px(f, "min-height", thema), `.ze-f (${thema})`).toBe(44);
      const mini = messen(thema, 375, ZE, el("button", "btn-ghost", "ze-mini"));
      expect(R.px(mini, "min-height", thema), `.ze-mini (${thema})`).toBe(44);
      expect(R.wert(mini, "width", thema), ".ze-mini pleine largeur au téléphone").toBe("100%");
      const inp = messen(thema, 375, ZE, el("div", "ze-zeit"), el("input", "inp", "ze-inp"));
      expect(R.px(inp, "min-height", thema), `.ze-inp (${thema})`).toBe(44);
    }
  });

  it("les zones sûres sont citées, jamais réécrites à la main", () => {
    const regles = ohneKommentare(BLOC);
    for (const j of ["--sicher-links", "--sicher-rechts", "--sicher-unten"])
      expect(regles, j).toContain(`var(${j})`);
    // env() ne doit PAS être réécrit ici : P0 l'a nommé une fois pour toutes.
    expect(regles.match(/env\(safe-area-inset/g) || []).toEqual([]);
  });

  it("rien ne pose une largeur fixe qui ferait défiler la page en travers", () => {
    const regles = ohneKommentare(BLOC);
    // Une largeur en px sur un bloc de CONTENU est la faute qui fabrique un
    // défilement horizontal. Deux formes n'en sont pas, et elles sont nommées
    // plutôt que tues : `min-width` de pilule (20/22 px) borne un compteur, et
    // `width:1px` sur le `thead` replié est la mise à l'écart accessible d'un
    // en-tête que l'œil ne voit plus mais qu'un lecteur d'écran lit encore.
    const largeurs = (regles.match(/(^|[;{])\s*width\s*:\s*\d+px/g) || [])
      .filter((x) => !/width\s*:\s*1px/.test(x));
    expect(largeurs, "aucune largeur fixe en pixels").toEqual([]);
    // La mise à l'écart de l'en-tête va par paire : 1 px ET un découpage.
    expect(regles, "l'en-tête replié est bien mis à l'écart, pas caché")
      .toContain("clip-path:inset(50%)");
    // TÉMOIN POSITIF : le motif sait voir une vraie largeur fixe.
    expect(((".x{width:320px}").match(/(^|[;{])\s*width\s*:\s*\d+px/g) || []).length).toBe(1);
  });
});

// ============================================================
//  ② L'ORDINATEUR — LARGEUR DE LECTURE, SURVOL, FOCUS.
// ============================================================
describe("Z2 ② au bureau : une largeur de lecture, un survol court, un focus visible", () => {
  it("le texte suivi est borné à la largeur de lecture", () => {
    for (const thema of THEMEN) {
      const m = messen(thema, 1280, ZE, el("p", "ze-meldung"));
      expect(R.wert(m, "max-width", thema), `.ze-meldung (${thema})`).toBe("76ch");
      const l = messen(thema, 1280, ZE, el("aside", "card", "hoch", "ze-historie"),
        el("ul", "ze-liste"));
      expect(R.wert(l, "max-width", thema), `.ze-liste (${thema})`).toBe("76ch");
    }
  });

  it("le focus est visible partout où le clavier passe, dans les deux thèmes", () => {
    const auFokus = (e) => ({ ...e, etat: ["focus", "focus-visible"] });
    for (const thema of THEMEN) {
      for (const cible of [el("button", "ze-f"), el("div", "ze-zeit")]) {
        const m = R.rechnen([wurzel(thema), INHALT, ZE, auFokus(cible)],
          { thema, breite: 1280 });
        const o = m.get("outline");
        expect(o, `${cible.classes.join(".")} au focus (${thema})`).toBeTruthy();
        expect(o.wert, `${cible.classes.join(".")} au focus (${thema})`)
          .toContain("var(--fokus)");
      }
    }
    // TÉMOIN POSITIF : la mesure sait voir un focus aveugle.
    const faux = resolveur(".aveugle:focus-visible{outline:none}");
    const nu = faux.rechnen([{ tag: "input", classes: ["aveugle"], attrs: {},
      etat: ["focus-visible"] }]);
    expect(nu.get("outline").wert).toBe("none");
  });

  it("le survol est court et il ne remplace aucune information", () => {
    const regles = ohneKommentare(BLOC);
    // Toute transition cite un jeton de mouvement ; aucune durée écrite à la main.
    const durees = regles.match(/transition[^;}]*/g) || [];
    expect(durees.length).toBeGreaterThan(0);
    for (const d of durees)
      expect(d, `« ${d} » cite un jeton`).toMatch(/var\(--tr/);
    // Et aucune règle ne fait apparaître un CONTENU au seul survol.
    expect(regles.match(/:hover[^{]*\{[^}]*content\s*:/g) || []).toEqual([]);
  });
});

// ============================================================
//  ③ LES PASTILLES PORTENT LE STATUT — LES BOUTONS, JAMAIS.
// ============================================================
describe("Z2 ③ un statut se lit dans sa pastille, jamais dans la couleur d'un bouton", () => {
  it("chaque statut de l'écran sort en `.wchip` avec sa teinte", () => {
    for (const marque of ["ze-chip-praesenz", "ze-chip-durchfuehrung",
      "ze-chip-abweichung", "ze-chip-abwesenheit"]) {
      const re = new RegExp(`data-anker="${marque}"`);
      expect(JSX, marque).toMatch(re);
    }
    // …et chacune est bien une pastille : le mot `wchip` est écrit autant de
    // fois qu'il y a d'états montrés, en littéral comme en gabarit.
    const pastilles = JSX.match(/wchip/g) || [];
    expect(pastilles.length, "au moins une pastille par statut").toBeGreaterThanOrEqual(4);
    // Les deux pastilles dont la teinte VARIE la lisent dans le modèle
    // (`praesenzMeta`, `durchMeta`), jamais dans le JSX.
    expect(JSX).toContain("wchip ${z.praesenz.chip}");
    expect(JSX).toContain("wchip ${z.durchfuehrung.chip}");
  });

  it("aucune règle du bloc ne peint un bouton selon un état", () => {
    const regles = ohneKommentare(BLOC);
    // Un bouton peint en statut serait une règle qui associe un sélecteur de
    // bouton à une couleur de statut. Le bloc n'en porte aucune.
    const fautes = (regles.match(/\.ze-[\w-]*(btn|f|mini)[^{]*\{[^}]*var\(--st-(ok|gefahr|warn)\)/g) || [])
      // Le compteur `.ze-n` est une PILULE, pas un bouton : il peint le statut
      // en aplat et pose `--st-voll-tx` dessus, comme `.mobbar-n` de P0.
      .filter((x) => !x.includes(".ze-n"));
    expect(fautes, "aucun bouton n'annonce un état par sa couleur").toEqual([]);
    // TÉMOIN POSITIF : le motif sait reconnaître la faute.
    expect((".ze-btn-faux{background:var(--st-ok)}"
      .match(/\.ze-[\w-]*(btn|f|mini)[^{]*\{[^}]*var\(--st-(ok|gefahr|warn)\)/g) || []).length).toBe(1);
  });
});

// ============================================================
//  ④ LES ANCRES — CHAQUE ZONE ET CHAQUE GESTE SE NOMMENT.
// ============================================================
describe("Z2 ④ les ancres sont stables, et elles couvrent chaque zone et chaque geste", () => {
  const ancres = [...JSX.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);

  it("les zones de l'écran ont leur ancre", () => {
    for (const a of ["ze-schirm", "ze-kopf", "ze-filter", "ze-gitter", "ze-gruppe",
      "ze-kasten", "ze-zeile", "ze-unten", "ze-historie-tafel"])
      expect(ancres, a).toContain(a);
  });

  it("chaque geste a son ancre — c'est par elle que la recette le vise", () => {
    for (const a of ["ze-export-nachweis", "ze-export-lnw", "ze-abschluss",
      "ze-alle-anwesend", "ze-nach-plan", "ze-kasten-durchgefuehrt",
      "ze-abwesenheit", "ze-ruecknahme", "ze-ist-von", "ze-ist-bis",
      "ze-ist-speichern", "ze-praesenz-wahl", "ze-praesenz-grund",
      "ze-durch-wahl", "ze-durch-grund", "ze-historie", "ze-korrektur",
      "ze-klaerung", "ze-zelle-schliessen"])
      expect(ancres, a).toContain(a);
  });

  it("les trois états vides sont distincts, et chacun porte son ancre", () => {
    for (const a of ["ze-leer-sicht", "ze-leer-ungemessen", "ze-leer-filter"])
      expect(ancres, a).toContain(a);
    // …et chacun porte son motif : `.empty-grund` dit POURQUOI c'est vide.
    const vides = (JSX.match(/empty-grund/g) || []);
    expect(vides.length, "un motif par état vide").toBeGreaterThanOrEqual(3);
  });

  it("aucune ancre en double — une ancre qui vise deux choses ne vise rien", () => {
    // Les ancres d'une LIGNE se répètent autant qu'il y a de lignes : ce sont
    // les ancres du composant `ZeiterfassungZeile`, et elles sont écrites UNE
    // fois dans la source. C'est la source qu'on mesure.
    const compte = new Map();
    for (const a of ancres) compte.set(a, (compte.get(a) || 0) + 1);
    const doubles = [...compte.entries()].filter(([, n]) => n > 1).map(([a]) => a);
    expect(doubles, "chaque ancre est écrite une seule fois").toEqual([]);
  });
});

// ============================================================
//  ⑤ TOUT CONTRÔLE QUI REFUSE DIT POURQUOI (S38).
// ============================================================
describe("Z2 ⑤ un bouton désactivé dit pourquoi, et aucun n'est muet", () => {
  /** Chaque `<button …>` de la source, avec ses attributs. */
  const boutons = [...JSX.matchAll(/<button\b([\s\S]*?)>/g)].map((m) => m[1]);

  it("il y a des boutons, et la lecture les trouve tous", () => {
    expect(boutons.length, "la lecture du JSX a trouvé les boutons").toBeGreaterThanOrEqual(10);
  });

  it("tout bouton qui porte `disabled` porte aussi un `title` qui l'explique", () => {
    const muets = boutons
      .filter((b) => /\bdisabled=/.test(b))
      .filter((b) => !/\btitle=/.test(b));
    expect(muets, "un contrôle désactivé sans motif").toEqual([]);
    // TÉMOIN POSITIF : le motif sait dire non.
    const faux = ['<button disabled={x}>'].map((s) => /<button\b([\s\S]*?)>/.exec(s)[1])
      .filter((b) => /\bdisabled=/.test(b) && !/\btitle=/.test(b));
    expect(faux.length).toBe(1);
  });

  it("chaque `title` conditionnel rend \"\" quand il n'y a rien à refuser", () => {
    // La forme de la maison : title={cond ? tt("…") : ""}. Un title toujours
    // rempli deviendrait une infobulle permanente, ce qui n'est pas un refus.
    //
    // La lecture accepte UN niveau d'accolades imbriquées et s'arrête à la
    // bonne : un `title={x}` suivi d'un `>` faisait courir une lecture
    // paresseuse jusqu'au bloc suivant, et le banc reprochait alors à un
    // attribut ce qu'il avait lu dans le JSX d'en dessous.
    //
    // ON NE MESURE QUE LES CONTRÔLES. Un `title` sur un `<span>` n'est pas un
    // refus : c'est l'infobulle d'un texte que sa boîte coupe (charte 4B.5,
    // « un texte coupé sans son title »), et elle DOIT être remplie. Les
    // confondre ferait reprocher à l'une la règle de l'autre.
    const controles = [...JSX.matchAll(/<(?:button|input|select|textarea)\b([\s\S]*?)\/?>/g)]
      .map((m) => m[1]);
    const titres = controles
      .map((c) => /title=\{((?:[^{}]|\{[^{}]*\})*)\}/.exec(c))
      .filter(Boolean).map((m) => m[1]);
    expect(titres.length).toBeGreaterThanOrEqual(8);
    for (const t of titres) {
      const conditionnel = t.includes("?");
      // Un title constant est soit "" (rien à refuser), soit une variable de
      // refus déjà calculée (`refus`, `sperrGrund`) — elle vaut "" quand il
      // n'y a rien à dire, et le banc de la chaîne l'a mesuré.
      const constante = t.trim() === '""' || /^[a-zA-Z][\w.]*$/.test(t.trim());
      expect(conditionnel || constante, `title « ${t.slice(0, 60)} »`).toBe(true);
      if (conditionnel) expect(t, `title « ${t.slice(0, 60)} » finit par ""`).toContain('""');
    }
    // TÉMOIN POSITIF : la lecture sait isoler un attribut et pas le suivant.
    expect([...'<b title={a} x={b}>'.matchAll(/title=\{((?:[^{}]|\{[^{}]*\})*)\}/g)]
      .map((m) => m[1])).toEqual(["a"]);
  });

  it("un texte que sa boîte coupe porte SON title, rempli — et c'est autre chose", () => {
    // Le nom d'une personne et la liste des corrections sont coupés par leur
    // colonne : leur infobulle est une AIDE, pas un refus, et elle n'est
    // jamais vide (charte 4B.5, 4 847 textes coupés relevés le 29.09).
    expect(JSX).toMatch(/className="ze-name" title=\{z\.person\.name\}/);
    expect(JSX).toContain("title={z.korrekturen.map(");
  });

  it("les refus de l'écran passent par tt() — un refus allemand ne se corrige pas", () => {
    // Aucun texte visible écrit en dur hors de tt() : on mesure les libellés de
    // bouton, qui sont le cas le plus visible.
    const libelles = [...JSX.matchAll(/>\{tt\("([^"]+)"\)\}/g)].map((m) => m[1]);
    expect(libelles.length, "des libellés traduits").toBeGreaterThanOrEqual(10);
    // Un libellé écrit en clair entre deux balises serait une faute.
    const enDur = [...JSX.matchAll(/>([A-ZÄÖÜ][a-zäöüß]{3,}[^<>{}]*)</g)].map((m) => m[1].trim())
      .filter((s) => s.length > 3);
    expect(enDur, "aucun libellé hors de tt()").toEqual([]);
  });
});

// ============================================================
//  ⑥ CE QUE CE BANC NE PROUVE PAS — ET QUI EST DIT.
// ============================================================
describe("Z2 ⑥ la limite de l'instrument est écrite, pas tue", () => {
  it("le fichier dit lui-même qu'un banc n'est pas un navigateur", () => {
    expect(JSX).toContain("banc-nest-pas-navigateur");
    // Le résolveur ignore les combinateurs de frères : il peut crier à tort,
    // il ne peut pas taire un défaut. On le rappelle ici, et on vérifie que le
    // bloc n'en dépend pas pour une règle de mise en page.
    expect(ohneKommentare(BLOC).match(/[~+]\s*\./g) || [],
      "aucune règle de ce bloc ne dépend d'un combinateur de frères").toEqual([]);
  });

  it("HEX_SEUL reste l'outil de mesure, et il sait reconnaître une couleur", () => {
    expect(HEX_SEUL.test("#A2332F")).toBe(true);
    expect(HEX_SEUL.test("var(--st-gefahr)")).toBe(false);
  });

  it("l'écran s'importe vraiment : son graphe de modules résout", () => {
    // Ce que la lecture de texte ne peut pas voir : un import vers un nom qui
    // n'existe plus. Le module a été chargé en tête de fichier ; ici on
    // vérifie seulement qu'il rend bien un composant.
    expect(typeof SCHIRM.default, "l'écran a un export par défaut").toBe("function");
    expect(SCHIRM.default.length, "il prend ses props en un seul objet")
      .toBeLessThanOrEqual(1);
  });
});
