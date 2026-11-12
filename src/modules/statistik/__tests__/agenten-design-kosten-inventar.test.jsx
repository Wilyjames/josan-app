// ============================================================
//  BANC DE DESIGN — KOSTEN-INVENTAR : UNE SEULE ÉCHELLE DE TYPE (04.09.2026)
//
//  CE QU'IL MESURE, ET POURQUOI IL EXISTE. Constat de le propriétaire à l'écran,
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
  it("les cinq colonnes portent leur classe : ki-kopf, ki-kat, ki-wahl, ki-status, ki-wirkt, ki-betrag", () => {
    const h = rendu();
    // 06.09.2026 (ordre de le propriétaire, 03 h 35) — LE BANC SE RESSERRE : la
    // cinquième colonne, celle de l'ARGENT, entre dans la liste des rôles
    // nommés. Le montant courait avant dans la sous-ligne grise.
    for (const k of ["ki-tabelle", "ki-kopf", "ki-kat", "ki-kat-sub", "inp ki-wahl",
      "ki-wahl-z", "ki-status", "ki-wirkt", "ki-betrag"]) {
      expect(h, `classe manquante : ${k}`).toContain(k);
    }
    // Le nom de la catégorie reste un <b> DANS .ki-kat — c'est le sélecteur
    // que le CSS de la maison vise (`.ki-kat b`).
    expect(h).toMatch(/class="ki-kat"><b>/);
    // L'en-tête a bien ses CINQ étiquettes, une par colonne.
    const kopf = h.slice(h.indexOf('class="ki-kopf'), h.indexOf('class="ki-zeile"'));
    expect((kopf.match(/<span>/g) || []).length).toBe(5);
    // …et elles sont COURTES : « Wirkung einstellen » faisait dix-huit
    // capitales dans une colonne de 176 px. Aucune étiquette de colonne ne
    // dépasse douze signes.
    for (const e of kopf.match(/<span>([^<]*)<\/span>/g) || []) {
      const mot = e.replace(/<[^>]+>/g, "").trim();
      expect(mot.length, `en-tête trop long : « ${mot} »`).toBeLessThanOrEqual(12);
    }
  });

  it("l'argent a sa colonne : seul en gras, à droite, sorti de la phrase", () => {
    const h = rendu();
    // Une ligne = un montant, et il est dans .ki-betrag — pas dans la
    // sous-ligne, qui ne compte plus que les positions.
    expect((h.match(/class="ki-betrag"/g) || []).length)
      .toBe((h.match(/class="ki-zeile"/g) || []).length);
    expect(h, "le montant est le SEUL gras de la ligne, donc un <b>")
      .toMatch(/<b class="ki-betrag"[^>]*>[^<]*€<\/b>/);
    // La sous-ligne a rendu l'argent : elle ne porte plus d'euro.
    for (const s of h.match(/<span class="ki-kat-sub">([\s\S]*?)<\/span>/g) || []) {
      expect(s, `un montant traîne encore dans la sous-ligne : ${s}`).not.toContain("€");
    }
  });

  it("sous 820 px l'en-tête disparaît — chaque cellule dit alors son nom par data-lbl", () => {
    const h = rendu();
    // UNE SEULE grammaire de cartes dans la maison : `data-lbl`, celle des
    // `.tbl-karten`. Le banc responsive-zahlen interdit d'en ouvrir une
    // seconde (`data-l`) — ce banc-ci le redit là où il mesure.
    for (const l of ["Wirkung", "Status", "Ergebnis", "Betrag"]) {
      expect(h, `data-lbl manquant : ${l}`).toContain(`data-lbl="${l}"`);
    }
    expect(h, "seconde grammaire de cartes").not.toMatch(/\sdata-l="/);
    // …et le sélecteur garde un nom accessible, que le CSS soit là ou non.
    expect(h).toMatch(/<div class="jw inp ki-wahl"><button[^>]*aria-label="Wirkung"/);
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
    expect(h).toMatch(/<button (?:data-anker="[^"]*" )?class="wchip ki-reset"/);
    // La position qui porte sa propre règle : une pastille NOMMÉE, pas une
    // couleur posée en style en ligne.
    expect(h).toContain('class="wchip amber"');
    // `.linkbtn` — l'or gras 800 au milieu des pastilles — a disparu.
    expect(h).not.toContain("linkbtn");
    // Chaque .ki-status ne contient que des .wchip : pas de texte nu.
    // 06.09.2026 — LE BANC SE RESSERRE : la cellule porte désormais son
    // `data-l` (elle dit son nom sous 820 px), et l'ancienne accroche
    // `<div class="ki-status">` ne la rencontrait plus — la boucle tournait à
    // vide, banc vert et mesure éteinte. L'accroche est donc relâchée sur les
    // attributs, ET le banc vérifie qu'il a bien trouvé ses trois cellules.
    const stat = h.match(/<div class="ki-status"[^>]*>[\s\S]*?<\/div>(?=<div class="ki-wirkt")/g) || [];
    expect(stat.length, "aucune cellule Status mesurée — l'accroche a glissé")
      .toBe((h.match(/class="ki-zeile"/g) || []).length);
    for (const bloc of stat) {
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

  it("aucune clef de catégorie brute n'atteint l'écran", () => {
    const h = rendu({ periode: "jahr", ankerIso: new Date("2026-09-02") });
    const texte = h.replace(/<[^>]+>/g, " ");
    const clefs = texte.match(/\b[a-z]+_[a-z]+\b/g) || [];
    expect(clefs, `clef(s) brute(s) à l'écran : ${clefs.join(", ")}`).toEqual([]);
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

  // ------------------------------------------------------------
  //  06.09.2026 · ORDRE DE LE PROPRIÉTAIRE — « les textes sont trop grossiers ».
  //  Trois mesures de plus, sur le TEXTE que le panneau met à l'écran.
  // ------------------------------------------------------------
  it("aucune phrase d'aide ne court : la plus longue tenait 352 signes", () => {
    const longues = [];
    for (const m of code.matchAll(/tt\("((?:[^"\\]|\\.)*)"\)/g)) {
      if (m[1].length > 110) longues.push(`${m[1].length} signes — « ${m[1].slice(0, 60)}… »`);
    }
    expect(longues, `phrase(s) trop longue(s) : ${longues.join(" | ")}`).toEqual([]);
  });

  it("le titre du panneau est un NOM, pas une phrase en capitales", () => {
    const t = code.match(/className="sec-t">\{tt\("([^"]*)"\)\}/);
    expect(t, "le titre de section doit rester un tt() lisible").toBeTruthy();
    expect(t[1].length, `titre trop long : « ${t[1]} »`).toBeLessThanOrEqual(20);
    expect(t[1], "la question descend dans l'aide, en phrase").not.toContain("?");
  });

  it("une catégorie sans libellé ne tombe plus sur sa clef brute", () => {
    // `KAT_LABEL[k] || k` rendait « psa_kleidung » tel quel. Le repli rend
    // maintenant un mot — le souligné n'atteint plus l'écran.
    expect(code, "le repli `|| k` est revenu").not.toMatch(/KAT_LABEL\[k\]\s*\|\|\s*k\s*;/);
    expect(code).toMatch(/replace\(\/_\/g, " "\)/);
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

  // ------------------------------------------------------------
  //  06.09.2026 · ORDRE DE LE PROPRIÉTAIRE (03 h 35) — « tu retravailleras aussi
  //  l'onglet du tableau des Kosten : les textes sont trop grossiers ».
  //  DEUX RÈGLES DE CE BANC SE RESSERRENT, aucune ne se désarme :
  //   · l'étiquette de colonne descend de --fs-xs (11 px) à --fs-xxs (10 px),
  //     la taille que la maison donne à TOUS ses en-têtes de tableau
  //     (`.tbl th`) — une étiquette ne pèse pas plus que ce qu'elle étiquette ;
  //   · l'interlettre est INTERDITE, ici comme dans la carte Vorschlag du
  //     material : le propriétaire les a fait retirer le 05.09 (« les textes sont
  //     moches »). Le banc du 04.09 EXIGEAIT .06em ; il exige maintenant son
  //     absence, et il la mesure sur tout le bloc, pas sur une seule règle.
  // ------------------------------------------------------------
  it("l'en-tête de colonnes est une ÉTIQUETTE : --fs-xxs, majuscules, poids 600, SANS interlettre", () => {
    const r = css.match(/\.ki-kopf\{[^}]*\}/);
    expect(r, "règle .ki-kopf{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("var(--fs-xxs)");
    expect(r[0]).toContain("text-transform:uppercase");
    expect(r[0]).toMatch(/font-weight:600/);
    expect(r[0], "ordre du 06.09 : plus un seul letter-spacing").not.toContain("letter-spacing");
  });

  // 27.10.2026 · capture de le propriétaire — chaque ligne est sa propre grille : une
  // piste `auto` y prend la largeur de SON contenu, et la ligne qui porte la
  // pastille « 2× eigene Regel » décalait son sélecteur hors de l'alignement.
  it("les pistes de la grille ne dépendent pas du contenu de la ligne (aucune piste auto)", () => {
    const r = css.match(/\.ki-kopf,\.ki-zeile\{[^}]*\}/);
    expect(r, "règle .ki-kopf,.ki-zeile{…} absente de src/styles.js").toBeTruthy();
    const pistes = (r[0].match(/grid-template-columns:([^;]*)/) || [])[1] || "";
    expect(pistes, "grid-template-columns absent").not.toBe("");
    expect(pistes, "une piste auto suit le contenu de chaque ligne").not.toMatch(/\bauto\b/);
  });

  it("pas un letter-spacing dans tout le bloc .ki-* — l'ordre du 06.09 vaut pour chaque règle", () => {
    expect(bloc, "un interlettre est revenu dans le Kosten-Inventar").not.toContain("letter-spacing");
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
    // 06.09.2026 — la pastille portait .02em ; elle n'en porte plus.
    expect(r[0], "ordre du 06.09 : plus un seul letter-spacing").not.toContain("letter-spacing");
    // La variante « gold » que l'en-tête de section demande doit exister.
    expect(css, "variante .wchip.gold absente").toMatch(/\.wchip\.gold\{[^}]*\}/);
  });

  it("la colonne Betrag est la SEULE en gras : à droite, --fs-md, chiffres tabulaires", () => {
    const r = css.match(/\.ki-betrag\{[^}]*\}/);
    expect(r, "règle .ki-betrag{…} absente de src/styles.js").toBeTruthy();
    expect(r[0]).toContain("text-align:right");
    expect(r[0]).toContain("font-variant-numeric:tabular-nums");
    expect(r[0]).toContain("var(--fs-md)");
    expect(r[0]).toMatch(/font-weight:700/);
    // …et rien d'autre de la ligne ne monte à 700 : le nom de la Kostenart
    // reste à 600, la sous-ligne à 400, la colonne Ergebnis sans graisse.
    expect(css.match(/\.ki-kat b\{[^}]*\}/)[0]).toMatch(/font-weight:600/);
    expect(css.match(/\.ki-kat-sub\{[^}]*\}/)[0]).toMatch(/font-weight:400/);
    expect(css.match(/\.ki-wirkt\{[^}]*\}/)[0]).not.toContain("font-weight");
    // Toute classe neuve porte son pendant sombre — sans lui, l'encre claire
    // (#1A2738) tomberait sur le fond de nuit de la table (#151B24).
    expect(css, "pendant [data-theme=dark] de .ki-betrag absent")
      .toMatch(/\[data-theme=dark\][^{]*\.ki-betrag[^{]*\{[^}]*color:/);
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
    // 06.09.2026 — L'EN-TÊTE PART, LES NOMS DE COLONNE DOIVENT RESTER. Sous
    // 820 px `.ki-kopf{display:none}` : sans `data-l`, trois cellules muettes.
    expect(m[0], "les cellules ne disent plus leur nom sous 820 px")
      .toContain("content:attr(data-lbl)");
  });

  it("sous 640 px la ligne s'empile en UNE colonne — la loi de la maison", () => {
    const m = css.match(/@media\(max-width:640px\)\{[^{]*\.ki-zeile\{[\s\S]*?\n\}/);
    expect(m, "bloc @media(max-width:640px) des .ki-* absent de src/styles.js").toBeTruthy();
    expect(m[0]).toContain("grid-template-columns:1fr");
    expect(m[0]).toContain(".ki-betrag");
  });

  it("pas un seul px de police dans tout le bloc .ki-* : l'échelle passe par les variables", () => {
    expect(bloc).not.toMatch(/font-size:\s*\d+(\.\d+)?px/);
  });
});
