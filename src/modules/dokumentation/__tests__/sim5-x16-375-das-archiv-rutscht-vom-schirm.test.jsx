// ============================================================
//  SIM5 · X16 — L'ARCHIVE DE LA DOKUMENTATION GLISSAIT HORS DE L'ECRAN.
//
//  LE FAIT, MESURE A L'ECRAN DU STAGING LE 21.10 (niveau BROWSER_STAGING,
//  `ist/formes-X16.json` et `evidence/s5-formes-base-brut.json` sur
//  `origin/sim5/mesure-s5`). A 375 px, sur l'ecran `dokumentation` :
//
//   · ABW-X16-LANG-18 / -22 — DIX emplacements de
//     `div.tbl-wrap>table.tbl` sortent de leur cadre, jusqu'a 332 px hors
//     de l'ecran : l'en-tete « Fassung », la cellule « Version # », la
//     cellule « — », et la cellule « Erstellt von » (dont le releve brut
//     donne le texte : « Lohnbuchhaltung »). `hors_ecran: true` pour les
//     dix.
//   · ABW-X16-LANG-16 / -17 — et avec elles, l'action de la derniere
//     colonne : `table.tbl>tbody>tr>td>button.btn-ghost.sm` n'est plus
//     VISIBLE a 375 px alors qu'elle l'est a 1440 px. C'est le bouton
//     « Öffnen », le seul moyen de rouvrir une piece archivee.
//
//  LA CAUSE EST UNE SEULE. Neuf colonnes dans un `div.tbl-wrap` : sous
//  620 px la feuille donne `min-width: max-content` a la table et
//  `overflow-x: auto` au cadre. Le tableau garde donc sa largeur naturelle
//  et GLISSE ; rien ne se replie, et tout ce qui depasse 375 px est hors de
//  l'ecran — la derniere colonne la premiere. La maison a deja le geste qui
//  repond a cela (`ts-karten` / `tbl-karten`, styles.js l.5253-5261 et
//  l.5305-5308) : la ligne devient une CARTE sous 620 px, chaque cellule
//  prenant sa ligne avec son etiquette (`data-lbl`).
//
//  COMMENT CE BANC MESURE, ET CE QU'IL NE MESURE PAS. Il rend le tableau
//  pour de vrai (`ArchivTabelle`), lit la CHAINE D'ANCETRES de ses cellules
//  DANS LE MARKUP RENDU, et passe cette chaine au resolveur de cascade
//  (`src/__tests__/_kaskade.js`) sur la feuille reelle de la maison. Il ne
//  pose aucun pixel et ne sait pas la largeur d'un glyphe : il dit si la
//  regle qui REPLIE s'applique, et si la table garde sa largeur naturelle.
//  La preuve d'ecran reste due a la ligne de mesure.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../../../styles.js";
import { resolveur } from "../../../__tests__/_kaskade.js";
import { ArchivTabelle } from "../components/DokumentationBereich.jsx";

const R = resolveur(css);

/** Les fixtures sont inventees : identifiants « X16-… », aucune personne. */
const ARCHIV = [{
  id: "x16-archiv-1", nummer: "DOK-2099-X16-0001", version: 2,
  art: "tag", schluessel: "2099-10-01", fokus: "",
  variante: null, erstelltAm: "2099-10-01T08:00:00.000Z",
  von: "Lohnbuchhaltung", stand: "vorlaeufig",
  unterschied: ["Version 1"], dateiId: "x16-datei-1",
}];

const HTML = renderToStaticMarkup(createElement(ArchivTabelle, { archiv: ARCHIV, oeffnen: () => {} }));

/** Les classes d'un element, lues dans le markup rendu — on mesure ce que le
 *  composant pose VRAIMENT, jamais ce qu'on croit qu'il pose. */
const klassen = (balise) => {
  const m = new RegExp(`<${balise}\\b[^>]*class="([^"]*)"`).exec(HTML);
  return m ? m[1].split(/\s+/).filter(Boolean) : null;
};

const HTML_EL = { tag: "html", classes: [], attrs: {} };
const el = (tag, classes = [], attrs = {}) => ({ tag, classes, attrs });

/** La chaine REELLE : html > .shell > .main > .content > details.dok-archiv
 *  > <le cadre rendu> > <la table rendue> > tbody > tr > td. */
const PILE_TABELLE = () => [
  HTML_EL, el("div", ["shell"]), el("div", ["main"]), el("div", ["content"]),
  el("details", ["dok-regeln", "no-print", "dok-archiv"]),
  el("div", klassen("div") || []),
  el("table", klassen("table") || []),
];
const PILE_ZELLE = () => [...PILE_TABELLE(), el("tbody"), el("tr"), el("td", [], { "data-lbl": "x" })];

const mesure = (breite, pile = PILE_ZELLE) => R.rechnen(pile(), { breite, thema: "hell", media: "screen" });

describe("SIM5 X16 · l'archive se replie au telephone au lieu de glisser", () => {
  it("le tableau se rend, avec sa ligne et son bouton d'ouverture", () => {
    expect(HTML).toContain("DOK-2099-X16-0001");
    expect(HTML, "le bouton « Öffnen » manque").toContain("btn-ghost sm");
  });

  // La feuille sort la cellule du flux du tableau — `block` au premier
  // palier, `flex` au dernier qui l'emporte. Ce qui compte n'est pas LEQUEL
  // des deux, c'est qu'elle ne soit plus une COLONNE : elle prend sa ligne.
  it("A 375 PX, LA LIGNE DEVIENT UNE CARTE — la cellule n'est plus une case de tableau", () => {
    expect(["block", "flex"],
      "la cellule reste une case : les neuf colonnes gardent leur rang et glissent hors de l'ecran")
      .toContain(R.wert(mesure(375), "display"));
  });

  it("a 375 px, la table NE GARDE PLUS sa largeur naturelle", () => {
    const v = R.wert(mesure(375, PILE_TABELLE), "min-width");
    expect(v, "min-width: max-content tient la table a sa largeur de neuf colonnes et la fait glisser")
      .not.toBe("max-content");
  });

  it("au poste de travail (1200 px) le tableau reste un tableau", () => {
    expect(R.wert(mesure(1200), "display")).not.toBe("block");
  });

  it("chaque cellule du corps porte son etiquette de carte, sinon la carte est muette", () => {
    const corps = HTML.slice(HTML.indexOf("<tbody>"));
    const cellules = corps.match(/<td\b[^>]*>/g) || [];
    expect(cellules.length, "aucune cellule lue").toBeGreaterThan(5);
    // La derniere cellule ne porte que l'action : la feuille la pose a droite
    // sans etiquette (styles.js, `.tbl.tbl-karten td:last-child`).
    const sansEtiquette = cellules.slice(0, -1).filter((c) => !/data-lbl="/.test(c));
    expect(sansEtiquette, `cellules sans etiquette : ${sansEtiquette.join(" ")}`).toHaveLength(0);
  });
});
