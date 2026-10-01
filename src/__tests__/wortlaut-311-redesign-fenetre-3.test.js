// ============================================================
//  WORTLAUT 311 · 01.10.2026 — LE REDESSIN DE LA RÉGION DE LA FENÊTRE 3
//  (reprise) : Datencenter, Kunden, Pflichten-Deckung, Kombinationen, et la
//  collision de classes qui défaisait tous les petits boutons de la maison.
//
//  Wilfrid : « tout ce qui a ete programmer depui lundi est tellement moche
//  en design que ca soit sur l ordinateur ou sur e tel..tout ca doit etre
//  redesigner d urgence... ».
//
//  LES FAITS MESURÉS AU NAVIGATEUR (docs/AUTOPILOT/REDESIGN-311/<écran>/
//  MESURES.md, deux mesures concordantes par largeur, page rechargée) :
//   · la racine de la Sakra-Mappe était écrite `.sm{…}` : chaque
//     `.btn-ghost.sm` de la maison rendait `padding:9px 0` et
//     `margin:0 128,8px` sur le Datencenter à 1440 px ;
//   · Datencenter : premier document à 1 159 px du haut au téléphone, un
//     cadre de 558 px qui défilait 1 599 px de tableau au bureau, le Stand
//     tronqué, onze pastilles fendues ;
//   · Kunden : la liste à 560 px du haut au téléphone, sous deux aides et un
//     titre répété ;
//   · Pflichten-Deckung : une liste à hauteur bornée qui défilait dans la
//     page ;
//   · Kombinationen : cinq cibles sous 44 px au téléphone.
//
//  CE BANC PROUVE LA RÈGLE, hors ligne, par la cascade résolue. Il ne prouve
//  aucun pixel : les mesures d'après sont jointes au commit.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const R = resolveur(css);
const el = (tag, classes, attrs = {}, etat = []) => ({ tag, classes, attrs, etat });
const w = (Rx, pile, breite, prop) => {
  const m = Rx.rechnen(pile, { breite });
  return m.get(prop) ? String(m.get(prop).wert).trim() : null;
};
/** La même valeur, vide plutôt que nulle, pour les négations sur un motif. */
const ws = (Rx, pile, breite, prop) => w(Rx, pile, breite, prop) || "";
const durch = (Rx, pile, breite, prop) => R.durch(Rx.rechnen(pile, { breite }), prop);

const BTN = [el("div", ["kf-lt-akt", "dz-leiste", "no-print"]), el("button", ["btn-ghost", "sm"])];
// LA RACINE DE LA MAPPE PORTE SA PROPRE CLASSE, et non plus le nom nu `.sm`
// avec son ancre pour la distinguer. Cette fenêtre a réparé la collision par un
// RENOMMAGE (`.sm-mappe`) plutôt que par un sélecteur d'attribut, et la raison
// n'est pas l'ancienneté : l'étalon dit qu'aucune ancre ne se déplace ni ne se
// renomme, parce que quatre fenêtres écrivent des sondes dessus. Faire porter
// une règle de mise en page par une ancre crée la dépendance inverse : le jour
// où quelqu'un renomme l'ancre, l'écran se défait et aucun banc de cascade ne
// le voit, puisque la règle existe toujours. Et `.sm` continuerait de nommer
// deux choses, ce qui est le défaut lui-même.
const MAPPE = [el("main", ["content"]), el("div", ["sm-mappe"], { "data-anker": "sakra-mappe" })];

describe("la collision `.sm` : la racine de la Mappe ne vise plus que la Mappe", () => {
  it("un petit bouton garde son rembourrage et ne se centre plus par une marge automatique", () => {
    for (const breite of [375, 1440]) {
      expect(w(R, BTN, breite, "margin-left"), `à ${breite}`).not.toBe("auto");
      expect(ws(R, BTN, breite, "padding-left"), `à ${breite}`).not.toMatch(/sicher-links/);
      expect(w(R, BTN, breite, "padding-left"), `à ${breite}`).toBe("13px");
      expect(w(R, BTN, breite, "flex-direction"), `à ${breite}`).not.toBe("column");
      expect(ws(R, BTN, breite, "max-width"), `à ${breite}`).not.toMatch(/--lese/);
    }
  });

  it("la Mappe, elle, garde exactement ses règles", () => {
    expect(w(R, MAPPE, 1440, "flex-direction")).toBe("column");
    expect(w(R, MAPPE, 1440, "margin-left")).toBe("auto");
    expect(w(R, MAPPE, 1440, "padding-left")).toBe("var(--sicher-links)");
    expect(w(R, MAPPE, 375, "gap")).toBe("var(--sp-2)");
  });

  it("et sa largeur suit le bloc qui l'a élargie au bureau, pas ce banc", () => {
    // Ce contrôle disait `max-width: var(--lese)` à 1440 px. Il ne dit plus la
    // feuille : une autre fenêtre a posé, au-dessus de 1000 px, une Mappe de
    // `min(1080px,100%)` avec son contenu sur deux colonnes, et elle l'a écrite
    // sur le nom `.sm-mappe`, donc en reprenant ce renommage. Sous 1000 px, la
    // mesure de lecture reste la règle. Un banc qui garde un chiffre périmé
    // rougit pour une bonne raison et le dit mal.
    expect(w(R, MAPPE, 1440, "max-width")).toBe("min(1080px,100%)");
    expect(w(R, MAPPE, 999, "max-width")).toBe("var(--lese)");
    expect(w(R, MAPPE, 375, "max-width")).toBe("var(--lese)");
  });

  it("MUTANT : la racine renommée en `.sm` tout court redisperse les boutons", () => {
    const mute = css.replace(".sm-mappe{display:flex", ".sm{display:flex");
    expect(mute, "la mutation n'a pas pris").not.toBe(css);
    const M = resolveur(mute);
    // La marge automatique revient sur un bouton qui n'a rien demandé...
    expect(w(M, BTN, 1440, "margin-left")).toBe("auto");
    // ... et son rembourrage horizontal disparaît, ce qui est le défaut que
    // Wilfrid a photographié : le mot collé au bord de son bouton.
    expect(w(M, BTN, 1440, "padding-left")).toBe("var(--sicher-links)");
  });
});

describe("REDESIGN-311 · DATENCENTER", () => {
  const KPIS = [el("div", ["sec-b"]), el("div", ["kpis", "vw-abstand", "dz-kpis"])];
  // `dz-tabelle` ENVELOPPE le cadre : deux gardes lisent la classe du cadre
  // et celle du tableau mot pour mot.
  const CADRE = [el("div", ["sec-b"]), el("div", ["dz-tabelle"]), el("div", ["table-scroll", "tbl-karten"])];
  const STAND = [el("div", ["dz-tabelle"]), el("table", ["tbl"]), el("td", ["no-print"]), el("select", ["inp", "sm"])];

  it("les quatre états sur une rangée au bureau, deux par deux au pouce", () => {
    expect(w(R, KPIS, 1440, "grid-template-columns")).toMatch(/repeat\(4/);
    // Sous 540 px la maison pose déjà « 1fr 1fr » par une force ; sous 420 elle
    // passait à une colonne, et le Datencenter en est maintenant exempté.
    for (const b of [320, 375, 420, 540, 620]) {
      expect(w(R, KPIS, b, "grid-template-columns"), `à ${b}`).toMatch(/^(repeat\(2,|1fr 1fr$)/);
    }
    // les autres tuiles de la maison gardent leur colonne unique
    expect(w(R, [el("div", ["sec-b"]), el("div", ["kpis"])], 375, "grid-template-columns")).toBe("1fr");
  });

  it("le cadre du tableau ne défile plus en hauteur dans la page", () => {
    for (const b of [375, 1024, 1440]) expect(w(R, CADRE, b, "max-height"), `à ${b}`).toBe("none");
    // et seul ce cadre-là : la maison garde ses tableaux bornés ailleurs
    expect(w(R, [el("div", ["sec-b"]), el("div", ["table-scroll"])], 1440, "max-height")).toBe("62vh");
  });

  it("le choix du Stand a la largeur de son plus long mot, la pastille d'un seul tenant", () => {
    expect(w(R, STAND, 1440, "min-width")).toBe("17ch");
    expect(w(R, [el("div", ["dz-tabelle"]), el("table", ["tbl"]), el("td", []), el("span", ["wchip"])], 1440, "display")).toBe("inline-flex");
  });

  it("l'aide s'ouvre au doigt : une cible de 44 px", () => {
    expect(w(R, [el("details", ["dz-erkl"]), el("summary", [])], 375, "min-height")).toBe("var(--tap)");
  });

  it("MUTANT : sans la règle du cadre, le défilement imbriqué revient", () => {
    const mute = css.replace(".dz-tabelle>.table-scroll{max-height:none}", "");
    expect(mute).not.toBe(css);
    expect(w(resolveur(mute), CADRE, 1440, "max-height")).toBe("62vh");
  });
});

describe("REDESIGN-311 · KUNDEN", () => {
  const LISTE = [el("div", ["kst"]), el("div", ["kst-liste"])];
  it("les clients en grille de fiches au bureau, une colonne au pouce", () => {
    expect(w(R, LISTE, 1440, "display")).toBe("grid");
    expect(w(R, LISTE, 1440, "grid-template-columns")).toMatch(/auto-fill/);
    expect(w(R, LISTE, 375, "grid-template-columns")).toBe("minmax(0,1fr)");
  });
  it("le titre répété reste au lecteur d'écran, et seulement à lui", () => {
    const t = [el("div", ["kst-kopf"]), el("h3", ["kst-titel", "kst-sr"])];
    expect(w(R, t, 1440, "position")).toBe("absolute");
    expect(w(R, t, 1440, "width")).toBe("1px");
  });
  it("l'aide derrière une info de 44 px", () => {
    expect(w(R, [el("details", ["kst-erkl"]), el("summary", [])], 375, "min-height")).toBe("var(--tap)");
  });
});

describe("REDESIGN-311 · PFLICHTEN-DECKUNG", () => {
  const LISTE = [el("div", ["sec-b"]), el("div", ["kf-liste", "ganz", "pfl-deckung"])];
  const KNOPF = [el("div", ["kf-liste", "ganz", "pfl-deckung"]), el("div", ["kf-item", "rot"]),
    el("div", ["kf-lt-akt", "no-print"]), el("button", ["btn-ghost", "sm"])];
  it("la liste a sa hauteur : plus de cadre qui défile dans la page", () => {
    expect(w(R, LISTE, 1440, "max-height")).toBe("none");
    expect(w(R, LISTE, 375, "max-height")).toBe("none");
  });
  it("le geste à droite au bureau, pleine largeur et 44 px au pouce", () => {
    const akt = KNOPF.slice(0, 3);
    expect(w(R, akt, 1440, "grid-column-start") || w(R, akt, 1440, "grid-column")).toMatch(/2/);
    expect(w(R, KNOPF, 375, "min-height")).toBe("var(--tap)");
    expect(w(R, KNOPF, 375, "flex")).toBe("1 1 100%");
  });
  it("MUTANT : sans `ganz`, la liste redevient un cadre borné", () => {
    expect(w(R, [el("div", ["sec-b"]), el("div", ["kf-liste", "pfl-deckung"])], 1440, "max-height")).toMatch(/min\(60vh/);
  });
});

describe("REDESIGN-311 · STAMMDATEN-KOMBINATIONEN (par la feuille seule)", () => {
  const ANK = el("div", ["table-scroll"], { "data-anker": "stammdaten.kombinationen" });
  const CHAMP = [ANK, el("table", ["tbl"]), el("td", []), el("input", ["inp", "cell"])];
  const CODE = [ANK, el("table", ["tbl"]), el("tr", []), el("td", ["num"], {}, ["first-child"])];
  it("au téléphone, les champs du tableau sont des cibles de 44 px", () => {
    for (const b of [320, 375, 760]) expect(w(R, CHAMP, b, "min-height"), `à ${b}`).toBe("var(--tap)");
  });
  it("la case « Aktiv » garde sa taille, et c'est son ÉTIQUETTE qui porte la cible du pouce", () => {
    // Cette ligne était rapportée comme une LIGNE D'HÔTE : « la case ne peut
    // atteindre 44 px sans une étiquette autour d'elle ». Vérifié le 01.10
    // dans `src/legacy/App.jsx` : l'étiquette EXISTE, l'hôte l'a posée après
    // la mesure (une balise label portant aria-label Aktiv, dans la cellule).
    // Il ne manquait donc pas une ligne d'hôte mais une règle. La case garde
    // ses 22 px, parce qu'une case de 44 px est une faute de dessin ; c'est
    // l'étiquette, qui n'est pas la même boîte, qui porte la cible.
    const CASE = [ANK, el("table", ["tbl"]), el("td", ["c"]), el("input", [], { type: "checkbox" })];
    const ETIQ = [ANK, el("table", ["tbl"]), el("td", ["c"]), el("label", [])];
    for (const b of [320, 375, 1440]) {
      expect(w(R, ETIQ, b, "min-height"), `étiquette à ${b}`).toBe("var(--tap)");
      expect(w(R, ETIQ, b, "min-width"), `étiquette à ${b}`).toBe("var(--tap)");
      expect(w(R, ETIQ, b, "display"), `étiquette à ${b}`).toBe("inline-flex");
    }
    expect(w(R, CASE, 1440, "height"), "la case elle-même a grossi").toBe("22px");
    expect(w(R, CASE, 375, "height"), "la case elle-même a grossi").toBe("28px");
  });

  it("et la colonne du code reste visible quand le tableau défile de côté", () => {
    expect(w(R, CODE, 375, "position")).toBe("sticky");
    expect(w(R, CODE, 375, "left")).toBe("0");
    expect(w(R, CODE, 1440, "position")).not.toBe("sticky");
  });
  it("la règle ne sort pas de son tableau", () => {
    const ailleurs = [el("div", ["table-scroll"]), el("table", ["tbl"]), el("td", []), el("input", ["inp", "cell"])];
    expect(w(R, ailleurs, 375, "min-height")).not.toBe("var(--tap)");
  });
});

describe("les interdits de la feuille, pour ces blocs", () => {
  const bloc = (nom) => {
    const a = css.indexOf(`/* == REDESIGN-311 · ${nom}`);
    const b = css.indexOf(`/* ---- fin REDESIGN-311 · ${nom} ---- */`);
    expect(a, `bloc ${nom} introuvable`).toBeGreaterThan(-1);
    return css.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, "");
  };
  for (const nom of ["DATENCENTER", "KUNDEN", "PFLICHTEN-DECKUNG", "STAMMDATEN-KOMBINATIONEN"]) {
    it(`${nom} : aucune couleur en dur, aucun dégradé, aucune force`, () => {
      const t = bloc(nom);
      expect(t).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(/);
      expect(t).not.toMatch(/gradient/);
      expect(t).not.toMatch(/!important/);
    });
  }
});
