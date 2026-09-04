// ============================================================
//  BANC DE DESIGN — KOSTEN-INVENTAR : UNE SEULE ÉCHELLE DE TYPE (04.09.2026)
//
//  CE QU'IL MESURE, ET POURQUOI IL EXISTE. Constat de Wilfrid à l'écran,
//  04.09.2026, 14 h, sur « KOSTEN-INVENTAR — WIE WIRKEN DIESE KOSTEN? (9) » :
//  « les textes doivent être mieux designés et harmonisés dans ce module ;
//  ce tableau doit être harmonisé, les textes mieux designés ; tous les
//  textes qui ont une police semblable doivent être mieux harmonisés ».
//
//  CE QUI ÉTAIT MESURÉ AVANT LE GESTE — quatre tailles pour quatre colonnes
//  d'un même rang, aucune ne se déduisant d'une autre :
//    · le nom de la Kostenart (`.ki-kat b`)      : var(--fs-lg)  = 15 px
//    · sa sous-ligne (`.fns`, couleur SANS taille) : le corps hérité
//    · le sélecteur (`.inp`)                     : var(--fs-lg)  = 15 px
//    · les pastilles (`.wchip`)                  : var(--fs-xxs) = 10 px, gras 900
//    · le retour au standard (`.linkbtn`)        : var(--fs-sm), or, gras 800
//  …et l'en-tête de colonnes portait `fns` + font-weight 800 sans taille
//  propre : une étiquette de tableau de la même taille que le texte qu'elle
//  étiquette. Neuf lignes, neuf cartes flottantes, neuf ombres.
//
//  CE QUE CE BANC TIENT :
//   ① l'écran RENDU (react-dom/server, trois positions de test) porte les
//      classes de l'échelle — et AUCUN style en ligne de police ;
//   ② la CHAÎNE sur le texte du composant : pas un `style={{ fontSize`,
//      pas un `fontWeight`, pas un px de police dans le JSX ;
//   ③ le CSS de la maison (src/styles.js) porte bien l'échelle demandée.
//      ③ EST ROUGE TANT QUE LA SESSION N'A PAS POSÉ LES RÈGLES : ce fichier
//      n'a PAS le droit d'écrire dans src/styles.js — les règles exactes
//      voyagent dans le champ `css_manquant` du rapport. NE PAS AFFAIBLIR
//      CE BLOC pour le faire verdir : c'est lui qui dit ce qui manque.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import KostenInventar from "../components/KostenInventar.jsx";

const QUELLE = new URL("../components/KostenInventar.jsx", import.meta.url);
const STYLES = new URL("../../../styles.js", import.meta.url);
const lies = (u) => readFileSync(u, "utf8");

/** Trois positions de test — une catégorie RÉGLÉE hors standard (le retour au
 *  standard apparaît), une position qui porte SA propre règle (la pastille
 *  ambre apparaît), une position ordinaire. */
const ST = {
  alleKosten: [
    { id: "a", kategorie: "material", betrag: 100, datum: "2026-09-02" },
    { id: "b", kategorie: "unterkunft", betrag: 200, datum: "2026-09-02", wirkung: "direkt" },
    { id: "c", kategorie: "kraftstoff", betrag: 300, datum: "2026-09-02" },
  ],
  einstellungen: { kostenmodell: { material: "pauschal_tage" } },
};

const rendu = (props = {}) =>
  renderToStaticMarkup(<KostenInventar st={ST} drole="statistiker" akteur="Statistiker" {...props} />);

// ============================================================
//  ① L'ÉCRAN RENDU PORTE LES CLASSES DE L'ÉCHELLE
// ============================================================
describe("① le tableau rendu nomme le rôle de chaque texte au lieu de le peindre", () => {
  it("les quatre colonnes portent leur classe : ki-kopf, ki-kat, ki-wahl, ki-status, ki-wirkt", () => {
    const h = rendu();
    for (const k of ["ki-tabelle", "ki-kopf", "ki-kat", "ki-kat-sub", "inp ki-wahl", "ki-status", "ki-wirkt"]) {
      expect(h, `classe manquante : ${k}`).toContain(k);
    }
    // Le nom de la catégorie reste un <b> DANS .ki-kat — c'est le sélecteur
    // que le CSS de la maison vise (`.ki-kat b`).
    expect(h).toMatch(/class="ki-kat"><b>/);
    // L'en-tête a bien ses quatre étiquettes, une par colonne.
    const kopf = h.slice(h.indexOf('class="ki-kopf'), h.indexOf('class="ki-zeile"'));
    expect((kopf.match(/<span>/g) || []).length).toBe(4);
  });

  it("les trois positions de test donnent des lignes, et la colonne Ergebnis est une seule structure", () => {
    const h = rendu();
    expect((h.match(/class="ki-zeile"/g) || []).length).toBeGreaterThanOrEqual(3);
    // Une ligne = un .ki-wirkt, et dedans le pictogramme et le mot ont chacun
    // leur rôle nommé (l'un prend l'encre, l'autre l'ardoise).
    expect((h.match(/class="ki-wirkt"/g) || []).length)
      .toBe((h.match(/class="ki-zeile"/g) || []).length);
    expect(h).toContain("ki-wirkt-ic");
    expect(h).toContain("ki-wirkt-t");
  });

  it("la colonne Status ne porte que des chips — plus un seul lien nu à côté", () => {
    const h = rendu();
    // La catégorie réglée hors standard : le retour au standard est un BOUTON,
    // mais habillé comme la pastille voisine (même hauteur, même graisse).
    expect(h).toMatch(/<button class="wchip ki-reset"/);
    // La position qui porte sa propre règle : une pastille NOMMÉE, pas une
    // couleur posée en style en ligne.
    expect(h).toContain('class="wchip amber"');
    // `.linkbtn` — l'or gras 800 au milieu des pastilles — a disparu.
    expect(h).not.toContain("linkbtn");
    // Chaque .ki-status ne contient que des .wchip : pas de texte nu.
    for (const bloc of h.match(/<div class="ki-status">.*?<\/div><div class="ki-wirkt">/g) || []) {
      const nu = bloc.replace(/<[^>]+>/g, "").trim();
      const chips = (bloc.match(/class="wchip/g) || []).length;
      if (nu) expect(chips, `texte nu hors chip : « ${nu} »`).toBeGreaterThan(0);
    }
  });

  it("les pastilles de l'en-tête de section prennent des variantes NOMMÉES, plus une couleur en ligne", () => {
    const h = rendu({ periode: "monat", ankerIso: new Date("2026-09-02") });
    expect(h).toContain('class="wchip slate"');
    expect(h).toContain("wchip slate ki-summe");
    expect(h).toContain('class="wchip gold"');
    // Le titre de section reste .sec-t — l'échelle des titres ne bouge pas.
    expect(h).toContain('class="sec-t"');
  });

  it("AUCUN style en ligne de police dans le HTML rendu", () => {
    const h = rendu({ periode: "jahr", ankerIso: new Date("2026-09-02") });
    for (const s of h.match(/style="[^"]*"/g) || []) {
      expect(s, `style en ligne de police : ${s}`).not.toMatch(/font-size|font-weight|font-family/i);
    }
    // …et pas un px de police non plus.
    expect(h).not.toMatch(/font-size\s*:\s*\d/i);
  });
});

// ============================================================
//  ② LA CHAÎNE — le texte du composant, lu tel qu'il est écrit
// ============================================================
describe("② la chaîne : le composant n'écrit plus une seule taille à la main", () => {
  const src = lies(QUELLE);
  // On ne lit que le CODE : les commentaires de ce fichier CITENT les
  // anciennes valeurs (`--fs-lg`, `linkbtn`…) pour dire ce qui a été réparé.
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

  it("pas un `style={{ fontSize` ni un `fontWeight` dans le JSX", () => {
    expect(code).not.toMatch(/fontSize/);
    expect(code).not.toMatch(/fontWeight/);
    expect(code).not.toMatch(/fontFamily/);
  });

  it("pas un px de police, pas une couleur de police posée à la main", () => {
    expect(code).not.toMatch(/font-size/i);
    // La palette `C` n'est plus importée : toutes les couleurs viennent des
    // classes de src/styles.js, donc du thème — sombre compris.
    expect(code).not.toMatch(/from\s+"\.\.\/\.\.\/\.\.\/styles\.js"/);
    expect(code).not.toMatch(/C\.(ink|slate|line|amber|green|red|prim)/);
  });

  it("`fns` — la couleur sans taille — ne sert plus de taille de texte ici", () => {
    expect(code).not.toMatch(/className="[^"]*\bfns\b/);
  });
});

// ============================================================
//  ③ LE CSS DE LA MAISON — ce que la session doit poser dans src/styles.js
//
//  ROUGE VOULU tant que les règles ne sont pas posées. Elles sont rendues
//  MOT POUR MOT dans `css_manquant` : ce bloc est leur contrat.
// ============================================================
describe("③ src/styles.js porte l'échelle du Kosten-Inventar", () => {
  // src/styles.js est un GABARIT : `${C.slate}` y est écrit tel quel, et son
  // accolade fermante coupe en deux toute règle lue à la naïve. On neutralise
  // les interpolations avant de lire les règles — on mesure la typographie,
  // pas la façon dont la palette est injectée.
  const css = lies(STYLES).replace(/\$\{[^}]*\}/g, "PALETTE");
  /** Le bloc `.ki-*` de la feuille, du premier sélecteur au dernier. */
  const bloc = (() => {
    const a = css.indexOf(".ki-kopf");
    const z = css.indexOf("}", css.lastIndexOf(".ki-wirkt"));
    return a < 0 ? "" : css.slice(a, z + 1);
  })();

  it("l'en-tête de colonnes est une ÉTIQUETTE : --fs-xs, majuscules, interlettre .06em, poids 600", () => {
    const r = css.match(/\.ki-kopf\{[^}]*\}/);
    expect(r, "règle .ki-kopf{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("var(--fs-xs)");
    expect(r[0]).toContain("text-transform:uppercase");
    expect(r[0]).toContain("letter-spacing:.06em");
    expect(r[0]).toMatch(/font-weight:600/);
  });

  it("le nom de la Kostenart est en --fs-md poids 600 — la taille du titre d'une carte voisine", () => {
    const r = css.match(/\.ki-kat b\{[^}]*\}/);
    expect(r, "règle .ki-kat b{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("var(--fs-md)");
    expect(r[0]).toMatch(/font-weight:600/);
    const sub = css.match(/\.ki-kat-sub\{[^}]*\}/);
    expect(sub, "règle .ki-kat-sub{…} absente de src/styles.js").toBeTruthy();
    expect(sub[0]).toContain("var(--fs-sm)");
    expect(sub[0]).toContain("font-style:normal");
    expect(sub[0]).toContain("tabular-nums");
  });

  it("le sélecteur « Wirkung einstellen » tient la loi du pouce : 44 px, pleine largeur, --fs-sm", () => {
    const r = css.match(/\.ki-wahl\{[^}]*\}/);
    expect(r, "règle .ki-wahl{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toMatch(/min-height:44px/);
    expect(r[0]).toContain("width:100%");
    expect(r[0]).toContain("var(--fs-sm)");
  });

  it("les chips de la colonne Status sont uniformes : --fs-xs, poids 600, même hauteur", () => {
    const r = css.match(/\.ki-status \.wchip\{[^}]*\}/);
    expect(r, "règle .ki-status .wchip{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("var(--fs-xs)");
    expect(r[0]).toMatch(/font-weight:600/);
    expect(r[0]).toMatch(/min-height:\d+px/);
    // La variante « gold » que l'en-tête de section demande doit exister.
    expect(css, "variante .wchip.gold absente").toMatch(/\.wchip\.gold\{[^}]*\}/);
  });

  it("la colonne Ergebnis est alignée à DROITE, en chiffres tabulaires, --fs-sm", () => {
    const r = css.match(/\.ki-wirkt\{[^}]*\}/);
    expect(r, "règle .ki-wirkt{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("text-align:right");
    expect(r[0]).toContain("font-variant-numeric:tabular-nums");
    expect(r[0]).toContain("var(--fs-sm)");
  });

  it("UNE seule carte, UNE seule ombre : les lignes sont séparées par un filet de 1px", () => {
    const t = css.match(/\.ki-tabelle\{[^}]*\}/);
    expect(t, "règle .ki-tabelle{…} absente de src/styles.js").toBeTruthy();
    expect(t[0]).toContain("box-shadow:var(--sh)");
    // `\n` en tête : la règle PROPRE à `.ki-zeile`, pas la grille partagée
    // `.ki-kopf,.ki-zeile{…}` qui la précède dans la feuille.
    const z = css.match(/\n\.ki-zeile\{[^}]*\}/);
    expect(z, "règle .ki-zeile{…} absente de src/styles.js").toBeTruthy();
    // Plus d'ombre ni de rayon par ligne — la carte est au-dessus.
    expect(z[0]).not.toContain("box-shadow");
    expect(z[0]).not.toContain("border-radius");
    expect(z[0]).toMatch(/border-top:1px solid/);
  });

  it("les gouttières et le padding sont ceux de la maison : gap 12px, padding 10px 14px", () => {
    const g = css.match(/\.ki-kopf,\.ki-zeile\{[^}]*\}/);
    expect(g, "règle .ki-kopf,.ki-zeile{…} absente de src/styles.js").toBeTruthy();
    expect(g[0]).toContain("gap:12px");
    expect(g[0]).toContain("padding:10px 14px");
  });

  it("sous 820 px la ligne s'empile — Kostenart en tête, puis Wirkung, puis Status et Ergebnis", () => {
    const m = css.match(/@media\(max-width:820px\)\{[^{]*\.ki-kopf\{[\s\S]*?\n\}/);
    expect(m, "bloc @media(max-width:820px) des .ki-* absent de src/styles.js").toBeTruthy();
    expect(m[0]).toContain(".ki-zeile");
    expect(m[0]).toContain(".ki-kat");
    expect(m[0]).toContain(".ki-wahl");
    expect(m[0]).toMatch(/grid-column:1\/-1/);
  });

  it("pas un seul px de police dans tout le bloc .ki-* : l'échelle passe par les variables", () => {
    expect(bloc).not.toMatch(/font-size:\s*\d+(\.\d+)?px/);
  });
});
