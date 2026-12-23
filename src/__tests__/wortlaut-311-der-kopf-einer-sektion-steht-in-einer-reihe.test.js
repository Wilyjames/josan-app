// ============================================================
//  WORTLAUT 311 · 01.10.2026 — L'EN-TÊTE D'UNE SECTION TIENT SUR SA RANGÉE.
//
//  CE QUE PROPRIETAIRE A ÉCRIT, mot pour mot : « tout ce qui a ete programmer
//  depui lundi est tellement moche en design que ca soit sur l ordinateur ou
//  sur e tel..tout ca doit etre redesigner d urgence... ».
//
//  LE FAIT MESURÉ AU NAVIGATEUR, deux lectures concordantes par largeur, page
//  rechargée à la largeur, sur trois écrans choisis pour leur nombre de
//  boutons d'en-tête (Datencenter : deux et trois ; Fahrgemeinschaft
//  Vorschläge : un ; Fahrgemeinschaft Statistik : zéro) :
//
//   ① LE PICTOGRAMME RESTE SEUL SUR SA LIGNE. À 375 px, `.sec-n` occupe une
//     rangée de 32,3 px de large et le titre descend à la rangée suivante, où
//     il prend 347,6 px. Un en-tête de deux boutons mesure 122 px de haut, et
//     178 px à 320 px. Un en-tête SANS bouton, pour un titre de dix
//     caractères (« AUSWERTUNG »), coûte encore 66 px pour deux rangées.
//     CAUSE : `.sec-h .sec-t{flex:1 1 100%}` dans la requête de média des
//     petits écrans. Le titre réclame une ligne entière, donc le pictogramme,
//     qui est `flex:0 0 auto`, ne peut plus l'accompagner. La règle de base,
//     hors requête, dit déjà `flex:1 1 auto` : la ligne de la requête est
//     une surcharge, et c'est elle le défaut.
//
//   ② LES BOUTONS SE DISPERSENT AU LIEU DE SE POUSSER. À 375 px :
//     « Kategorien ordnen » à x=57, « Papierkorb » à x=256, un trou de 65 px
//     entre les deux. À 320 px, trou de 37,4 px, et sur l'en-tête à trois
//     boutons le troisième part seul à x=181,6, ni à gauche ni à droite.
//     CAUSE : `margin:0 8px 8px auto` est posé sur CHAQUE bouton. Une marge
//     automatique absorbe l'espace libre ; quand plusieurs en portent une, cet
//     espace se PARTAGE. Un seul `auto`, sur le premier, pousse le groupe.
//     REVU LE 23.12.2026 (CSS-SOCLE), mesuré à 360 px : même seul, il ne pousse
//     que la PREMIÈRE rangée ; « Kategorien ordnen » à x=140 et « Papierkorb »
//     à x=22 dessous, un escalier. C'est la rangée (`justify-content:flex-end`)
//     qui pousse désormais, et plus aucun bouton ne porte d'`auto`.
//
//  CE QUE CE BANC PROUVE, HORS LIGNE : la règle gagnante, pour chaque
//  propriété et à chaque largeur. Il prouve la RÈGLE, jamais le pixel ; la
//  mesure au navigateur est jointe au commit, avant et après.
//
//  ET CE QU'IL NE PROUVE PAS, PARCE QUE JE L'AI CRU À TORT : que les libellés
//  des boutons d'en-tête étaient coupés. Je l'avais annoncé aux autres
//  fenêtres sur la foi d'une capture mise à l'échelle. Mesuré à 375 px par
//  deux méthodes indépendantes (copie posée hors flux en `width:max-content`,
//  et somme des boîtes internes plus rembourrage), les cinq boutons rendent
//  EXACTEMENT leur largeur naturelle : 83,5 contre 83,5 pour « Papierkorb »,
//  134,2 contre 134,2 pour « Kategorien ordnen ». `white-space:nowrap` les
//  protège déjà. Pas de défaut mesuré, donc pas de règle.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const R = resolveur(css);

const TETE = { tag: "div", classes: ["sec-h"], attrs: {} };
const TITRE = { tag: "span", classes: ["sec-t"], attrs: {} };
const PICTO = { tag: "span", classes: ["sec-n"], attrs: {} };
/** Le PREMIER bouton de l'en-tête : c'est lui, et lui seul, qui pousse. */
const btn = (classes, premier) => ({ tag: "button", classes, attrs: {},
  etat: premier ? ["first-of-type"] : [] });

const gagnant = (pile, breite) => R.rechnen(pile, { breite });
const wert = (m, prop) => (m.get(prop) ? String(m.get(prop).wert) : null);

/** Les largeurs de téléphone où le défaut a été photographié et mesuré. */
const TELEPHONES = [320, 360, 375, 414, 600, 760];
/** Les largeurs qui ne doivent PAS bouger : la requête de média s'arrête à 760. */
const GRANDS = [761, 900, 1024, 1440];

describe("Wortlaut 311 ① · le pictogramme ne reste plus seul sur sa ligne", () => {
  it("sur un téléphone, le titre prend la rangée MOINS la place du pictogramme", () => {
    // Ni `1 1 100%` (le pictogramme tombe seul au-dessus), ni `1 1 auto` (il
    // reste assez de place pour UN bouton, qui vient se serrer contre le titre
    // pendant que le suivant tombe seul). La base est la rangée moins la
    // largeur du plus large pictogramme mesuré dans l'app : 44,8 px, donc le
    // cran de huit au-dessus.
    for (const breite of TELEPHONES) {
      const f = wert(gagnant([TETE, TITRE], breite), "flex");
      expect(f, `à ${breite} px`).toBe("1 1 calc(100% - 48px)");
      expect(f, `à ${breite} px le titre prend encore toute la rangée`).not.toBe("1 1 100%");
    }
  });

  it("et la feuille ne porte plus la surcharge qui le posait", () => {
    expect(css).not.toMatch(/\.sec-h \.sec-t\{[^}]*flex:1 1 100%/);
  });

  it("le pictogramme, lui, ne change pas : il reste insécable à sa taille", () => {
    for (const breite of [320, 375, 761, 1440]) {
      expect(wert(gagnant([TETE, PICTO], breite), "flex"), `à ${breite} px`).toMatch(/0 0 auto/);
    }
  });

  it("sur grand écran, rien ne bouge : le titre y gardait déjà `1 1 auto`", () => {
    for (const breite of GRANDS) {
      expect(wert(gagnant([TETE, TITRE], breite), "flex"), `à ${breite} px`).toBe("1 1 auto");
    }
  });

  it("la promesse du 18.07 tient toujours : le titre s'affiche en entier, il ne s'élide pas", () => {
    for (const breite of TELEPHONES) {
      const m = gagnant([TETE, TITRE], breite);
      expect(wert(m, "white-space"), `à ${breite} px`).toBe("normal");
      expect(wert(m, "text-overflow"), `à ${breite} px`).toBe("clip");
      expect(wert(m, "overflow-x"), `à ${breite} px`).toBe("visible");
    }
  });
});

describe("Wortlaut 311 ② · la rangée pousse le groupe, au lieu de le disperser", () => {
  const FAMILLES = [["btn-ghost", "sm"], ["btn-ghost"], ["btn"], ["btn-prim"], ["btn-dark"]];

  it("la RANGÉE pousse à droite, et le premier bouton ne porte plus la marge automatique : elle faisait l'escalier", () => {
    for (const breite of TELEPHONES) {
      expect(wert(gagnant([TETE], breite), "justify-content"), `à ${breite} px`).toBe("flex-end");
      for (const cl of FAMILLES) {
        const m = gagnant([TETE, btn(cl, true)], breite);
        expect(wert(m, "margin-left"), `.${cl.join(".")} à ${breite} px`).toBe("0");
      }
    }
  });

  it("et AUCUN des suivants ne la porte : c'est là que l'espace se partageait", () => {
    for (const breite of TELEPHONES) {
      for (const cl of FAMILLES) {
        const m = gagnant([TETE, btn(cl, false)], breite);
        expect(wert(m, "margin-left"), `.${cl.join(".")} à ${breite} px`).not.toBe("auto");
      }
    }
  });

  it("le retrait de droite de l'en-tete vaut celui de gauche, et pas moins que l'arrondi", () => {
    // Mesure du 01.10 a 375 px : 14,8 px a gauche (le rembourrage de .sec-n),
    // 6,8 px a droite, pour un arrondi de carte de 14 px. Le coin du dernier
    // bouton tombait donc DANS l arrondi, ce qui se lit comme un bouton coupe.
    for (const breite of TELEPHONES) {
      expect(wert(gagnant([TETE], breite), "padding-right"), `a ${breite} px`).toBe("14px");
    }
  });

  it("les boutons gardent leur gouttière et leur descente de rangée", () => {
    for (const cl of [["btn-ghost", "sm"], ["btn-prim"]]) {
      const m = gagnant([TETE, btn(cl, false)], 375);
      // La gouttière est à GAUCHE : le premier bouton d'une rangée qui déborde
      // se posait sinon à x=0, sur le bord arrondi de la carte.
      expect(wert(m, "margin-left")).toBe("8px");
      expect(wert(m, "margin-right")).toBe("0");
      expect(wert(m, "margin-bottom")).toBe("8px");
      expect(wert(m, "margin-top")).toBe("0");
    }
  });

  it("sur grand écran, AUCUNE de mes deux règles n'agit : elles s'arrêtent à 760 px", () => {
    // L'invariant juste n'est PAS « la marge n'y vaut pas auto ». Mesure du
    // 01.10 : au-dessus de 760 px elle vaut déjà `auto`, et elle la tenait
    // AVANT moi, d'une règle `.sm` qui n'a rien à voir avec les en-têtes (voir
    // le banc de la collision de classes). L'invariant est que le vainqueur
    // ne soit aucune de mes deux règles.
    // `durch` rend `null` quand AUCUNE règle ne gagne, et c'est le cas depuis
    // que la collision de `.sm` est levée : avant, le conteneur d'écran nommé
    // `.sm` donnait une marge automatique à tous les petits boutons de l'app,
    // même sur ordinateur. On accepte donc les deux : pas de vainqueur, ou un
    // vainqueur qui n'est aucune de mes règles.
    const horsDeMoi = (q, ou) => {
      if (q === null || q === undefined) return;
      expect(String(q), ou).not.toMatch(/sec-h/);
    };
    for (const breite of GRANDS) {
      const m = gagnant([TETE, btn(["btn-ghost", "sm"], true)], breite);
      horsDeMoi(R.durch(m, "margin-left"), `marge du bouton à ${breite} px`);
      horsDeMoi(R.durch(gagnant([TETE, TITRE], breite), "flex"), `flex du titre à ${breite} px`);
    }
    // et le spacer, lui, n'est caché que sur téléphone
    for (const breite of TELEPHONES) {
      expect(wert(gagnant([TETE, { tag: "span", classes: ["grow"], attrs: {} }], breite), "display"),
        `à ${breite} px`).toBe("none");
    }
  });

  it("l'écran du chat garde sa propre mise en ordre : la correction ne l'écrase pas", () => {
    // `.dispo-chat .sec-h>.btn-ghost.sm` porte sa marge en `!important` depuis
    // le 24.09. Une correction de classe qui la mangerait déplacerait un
    // bouton que personne n'a demandé à déplacer.
    const m = R.rechnen([{ tag: "div", classes: ["dispo-chat"], attrs: {} }, TETE,
      btn(["btn-ghost", "sm"], true)], { breite: 375 });
    expect(wert(m, "margin-left")).toBe("12px");
    expect(wert(m, "margin-bottom")).toBe("6px");
  });
});

// ============================================================
//  WORTLAUT 311 ③ · LE PLANCHER DE LA COLONNE DE TEXTE DE L'EN-TÊTE.
//
//  POURQUOI IL ARRIVE EN DERNIER, et pas avec les deux autres. Mon balayage
//  des rangées flex m'avait remonté quatorze colonnes au zéro écrit, dont
//  sept rangées dans trois familles : `.fakt > .sec-t`, `.kf-item-z > .lbl`
//  et `.drow > .sec-t`. La fenêtre 1 m'a demandé d'y poser trois planchers.
//  EN LISANT LES SEPT SITES, AUCUN N'ÉTAIT CE QUE L'INSTRUMENT DISAIT : tous
//  étaient des `.sec-h > .sec-t` ou des étiquettes hors de ces rangées. La
//  cause était dans l'instrument : pour entrer dans son vocabulaire des
//  rangées, une classe devait porter `display:flex` ET `flex-wrap:wrap` dans
//  la MÊME règle, or `.sec-h` reçoit l'un ligne 345 et l'autre ligne 3319.
//  `.sec-h` n'était donc pas une rangée pour lui, et il allait chercher un
//  ancêtre quatorze lignes plus haut.
//
//  Les trois planchers demandés auraient fait tomber le compte de quatorze à
//  sept sans qu'un seul pixel bouge : le faux vert parfait. Après calibrage,
//  le compte réel était de 85, dont 71 titres et 9 étiquettes, tous dans un
//  `.sec-h`. Deux planchers suffisent, et ils tombent à 5.
//
//  ET CE PLANCHER EST UNE PRÉVENTION, PAS UNE CORRECTION. Mesuré au
//  navigateur après coup : à 375 px le titre est rendu sur 307 px et le
//  plancher vaut 178,1 px ; à 320 px, 251,7 px contre 178,1. Un plancher
//  au-dessous de la largeur rendue n'a pas pu agir. Il ne mordra que si des
//  boutons assez larges viennent un jour serrer le titre, et c'est ce jour-là
//  qu'il épargnera une phrase écrite à la verticale.
// ============================================================
describe("Wortlaut 311 ③ · la colonne de texte d'un en-tête a un plancher", () => {
  it("le titre porte un plancher, à toutes les largeurs", () => {
    for (const breite of [...TELEPHONES, ...GRANDS]) {
      const m = gagnant([TETE, TITRE], breite);
      expect(String(wert(m, "min-width")), `à ${breite} px`).toMatch(/18ch/);
      expect(R.durch(m, "min-width"), `à ${breite} px`).toMatch(/\.sec-h>\.sec-t/);
    }
  });

  it("l'étiquette aussi, et son plancher est posé DANS sa propre règle", () => {
    const LBL = { tag: "label", classes: ["lbl"], attrs: {} };
    for (const breite of [...TELEPHONES, ...GRANDS]) {
      expect(String(wert(gagnant([TETE, LBL], breite), "min-width")), `à ${breite} px`).toMatch(/18ch/);
    }
    // La règle de l'étiquette vient APRÈS celle du titre, à spécificité égale :
    // un plancher écrit plus haut n'arrivait jamais jusqu'à elle. C'est le
    // piège du Wortlaut 308, le même jour et sur le même élément.
    expect(css).not.toMatch(/\.sec-h>\.lbl\{[^}]*min-width:0/);
  });

  it("et la correction reste BORNÉE : un titre hors d'un en-tête n'est pas touché", () => {
    const m = R.rechnen([{ tag: "div", classes: ["sec-b"], attrs: {} }, TITRE], { breite: 375 });
    const v = wert(m, "min-width");
    expect(v === null || !/18ch/.test(String(v)), "le plancher a débordé hors des en-têtes").toBe(true);
  });
});

// ============================================================
//  LES DEUX MUTANTS. Un banc qui ne sait pas voir revenir le défaut qu'il
//  surveille rend vert pour une bonne raison ou pour une mauvaise, et rien ne
//  les distingue. On remet donc la faute dans la feuille, par le texte, et on
//  exige que le resolveur la retrouve.
// ============================================================
describe("Wortlaut 311 · les mutants : le banc voit le défaut revenir", () => {
  it("MUTANT ① : si le titre reprend `flex:1 1 100%`, la cascade le dit sur téléphone et se tait sur grand écran", () => {
    // L'ancre vise `text-overflow:clip!important`, qui n'appartient qu'a la
    // regle de la requete de media : une ancre sur `.sec-h .sec-t` seul aurait
    // mute la regle JUMELLE de la ligne 3116, qui ne gagne pas, et le mutant
    // aurait rendu vert sans rien avoir mute d'utile.
    const mute = css.replace(/(text-overflow:clip!important;[^}]*?)flex:1 1 calc\(100% - 48px\)/,
      "$1flex:1 1 100%");
    expect(mute, "la mutation n'a pas pris : le banc ne prouverait rien").not.toBe(css);
    const M = resolveur(mute);
    expect(String(M.rechnen([TETE, TITRE], { breite: 375 }).get("flex").wert)).toBe("1 1 100%");
    expect(String(M.rechnen([TETE, TITRE], { breite: 320 }).get("flex").wert)).toBe("1 1 100%");
    expect(String(M.rechnen([TETE, TITRE], { breite: 1440 }).get("flex").wert)).toBe("1 1 auto");
  });

  it("MUTANT ② : si la marge automatique revient sur TOUS les boutons, la cascade le dit", () => {
    const mute = css.replace(
      /\.sec-h button,\.sec-h \.btn,\.sec-h \.btn-ghost,\.sec-h \.btn-prim\{margin:0 0 8px 8px\}/,
      ".sec-h button,.sec-h .btn,.sec-h .btn-ghost,.sec-h .btn-prim{margin:0 0 8px auto}");
    expect(mute, "la mutation n'a pas pris : le banc ne prouverait rien").not.toBe(css);
    const M = resolveur(mute);
    // Le bouton NON premier reprend l'`auto` : c'est exactement la dispersion.
    expect(String(M.rechnen([TETE, btn(["btn-ghost", "sm"], false)], { breite: 375 }).get("margin-left").wert))
      .toBe("auto");
  });
});
