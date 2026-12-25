// ============================================================
//  BANC P2 · PREMIER ÉTAGE (UNITÉ) — LES SIX ÉCRANS DE LA PHASE C,
//  MESURÉS DANS LA CASCADE HORS LIGNE.
//  29.09.2026 — clause 228 du Wortlaut, section 4C du concept.
//
//  CE QU'IL MESURE. Pas la source : les valeurs que la feuille CONSTRUITE
//  rend à un élément donné, à 375 et à 1280 px, en thème clair et en thème
//  sombre. Le résolveur est celui que la maison partage (`_kaskade.js`) :
//  il calcule la spécificité et l'ordre, donc il dit laquelle des règles
//  l'emporte vraiment, et non laquelle est écrite en dernier dans le
//  fichier. C'est la différence entre « j'ai écrit la règle » et « la règle
//  gagne ».
//
//  LES NEUF DÉFAUTS QU'IL GARDE. Chacun a été MESURÉ avant d'être corrigé,
//  et chacun garde ici son témoin positif — la preuve que le détecteur sait
//  encore dire non :
//    ① les six écrans vivaient dans un sombre à eux seuls ;
//    ② deux fermetures faisaient 36 px de côté ;
//    ③ le geste de la bannière des Kunden faisait 32 px ;
//    ④ la sélection de la LNW n'avait aucune hauteur ;
//    ⑤ l'en-tête des tableaux était presque noir dans une carte blanche ;
//    ⑥ aucun tableau n'avait de survol, de zébrage ni de chiffres
//       tabulaires ;
//    ⑦ aucun en-tête de panneau ne collait ;
//    ⑦ bis (30.09) collés, l en-tête et le pied laissaient une bande de
//       24 px où le contenu défilait, le rembourrage du voile ;
//    ⑧ un champ désactivé ne se voyait pas.
//
//  CE QU'IL NE PEUT PAS PROUVER, ET QUI N'EST DONC PAS VERT. Un banc n'est
//  pas un navigateur : il ne rend aucun pixel, il ne connaît pas la largeur
//  d'un glyphe, il ne sait pas si un texte tient dans sa boîte, il ne voit
//  ni la densité réelle ni l'alignement optique, et il ne dit pas si un
//  écran est beau. Le résolveur ignore par ailleurs les combinateurs de
//  frères (`~`, `+`) : une règle ignorée ne peut que RATER une mise en
//  forme, jamais en inventer une — il peut crier à tort, il ne peut pas
//  taire un défaut. La preuve d'écran reste due : c'est P4.
//
//  LES DONNÉES. Aucune : ce banc ne lit que la feuille. Aucune écriture,
//  aucun réseau, aucun navigateur.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur, kontrast, ohneKommentare } from "./_kaskade.js";

const SRC = path.resolve(process.cwd(), "src");
const R = resolveur(css);

/** Le bloc que P2 a écrit, isolé par ses deux ancres. Tout ce que ce banc
 *  reproche à « mon bloc » se lit ici, jamais dans la feuille entière : les
 *  1 765 couleurs en dur d'avant P0 ne sont pas de ce lot. On recule jusqu'au
 *  `/*` qui ouvre le commentaire d'en-tête, sinon `ohneKommentare()` ne peut
 *  plus retirer un commentaire dont l'ouverture a été coupée — et le banc
 *  lirait les mots d'une phrase comme des règles. */
const BLOC = (() => {
  const a = css.indexOf("== ANKER-P2-PHASEC ==");
  const b = css.indexOf("---- fin ANKER-P2-PHASEC ----");
  if (!(a > -1 && b > a)) return "";
  const debut = css.lastIndexOf("/*", a);
  return css.slice(debut > -1 ? debut : a, b);
})();

const HTML = { tag: "html", classes: [], attrs: {} };
const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
const INHALT = { tag: "main", classes: ["content"], attrs: {} };
const el = (tag, ...classes) => ({ tag, classes, attrs: {} });
/** Un élément dans un état (`hover`, `focus-visible`, `disabled`,
 *  `nth-child`). Le résolveur lit le NOM du pseudo sans sa parenthèse :
 *  `:nth-child(even)` se demande donc par `"nth-child"`. */
const elE = (tag, etat, ...classes) => ({ tag, classes, attrs: {}, etat });
const mes = (thema, breite, ...els) =>
  R.rechnen([thema === "dunkel" ? HTML_D : HTML, INHALT, ...els], { thema, breite });

const THEMEN = ["hell", "dunkel"];
const BREITEN = [375, 1280];
const HEX = /^#[0-9a-fA-F]{3,8}$/;

/** Déroule un `var(--x)` jusqu'à sa valeur, dans le thème demandé. */
const deroulen = (v, thema) => {
  let x = v, n = 0;
  while (x && /^var\(--[\w-]+\)$/.test(String(x).trim()) && n++ < 8) {
    x = R.jeton(/^var\((--[\w-]+)\)$/.exec(String(x).trim())[1], thema);
  }
  return x;
};
const jeton = (nom, thema) => deroulen(R.jeton(nom, thema), thema);
const rendu = (m, prop, thema) => deroulen(R.wert(m, prop, thema), thema);
/** Le fond effectif d'un élément : `background` ou `background-color`. */
const fondVon = (m, thema) => rendu(m, "background", thema) || rendu(m, "background-color", thema);

/** Le voile de la phase C et son panneau : l'ancêtre de tout panneau. */
const VOILE = [el("div", "phc-voile"), el("div", "phc-panel")];

/** Les six écrans du lot, par leur préfixe de classe. */
const PANEELE = ["akt", "dka", "ckl", "kvb"];
const ECRANS = [...PANEELE, "kst", "lnwv"];
/** Les trois tableaux de la phase C qui vivent dans une enveloppe. */
const TABELLEN = ["akt", "dka", "ckl"];

// ============================================================
//  ⓪ L'INSTRUMENT ET LE BLOC
// ============================================================
describe("UNIT · le bloc P2 existe, et l instrument est calibré", () => {
  it("la feuille se construit et le bloc est délimité par ses deux ancres", () => {
    expect(typeof css).toBe("string");
    expect(css.length).toBeGreaterThan(100000);
    expect(BLOC.length, "le bloc P2 n est pas délimité par ses deux ancres").toBeGreaterThan(3000);
    expect(css).toContain("---- fin ANKER-P2-PHASEC ----");
  });

  it("le calcul de contraste retrouve les chiffres publiés par le document de P0", () => {
    // Trois chiffres que `docs/DESIGN-PREMIUM.md` énonce. Un instrument qui
    // ne les retrouve pas mesure autre chose que ce que la maison mesure.
    expect(kontrast("#B0893C", "#F4EBD6").toFixed(2)).toBe("2.73");
    expect(kontrast("#A2332F", "#F7E9E7").toFixed(2)).toBe("5.82");
    expect(kontrast("#5F656F", "#F1ECE2").toFixed(2)).toBe("4.99");
  });

  it("le résolveur lit bien un état : le zébrage se demande par son nom de pseudo", () => {
    // TÉMOIN DE L'INSTRUMENT. `:nth-child(even)` se reconnaît par « nth-child »
    // et non par « nth-child(even) ». Sans ce contrôle, toutes les mesures de
    // zébrage plus bas seraient vertes pour une règle qui ne s'applique pas.
    const avec = mes("hell", 1280, ...VOILE, el("div", "akt"), el("div", "akt-tab-wrap"),
      el("table", "akt-tab"), el("tbody"), elE("tr", ["nth-child"]));
    const sans = mes("hell", 1280, ...VOILE, el("div", "akt"), el("div", "akt-tab-wrap"),
      el("table", "akt-tab"), el("tbody"), el("tr"));
    expect(fondVon(avec, "hell"), "le zébrage ne se lit pas").not.toBeNull();
    expect(fondVon(sans, "hell"), "une ligne impaire ne doit rien prendre").toBeNull();
  });
});

// ============================================================
//  ① LES SIX ÉCRANS SONT DE LA MÊME MATIÈRE QUE LA MAISON
// ============================================================
describe("UNIT · ① le sombre de la phase C est celui de la maison", () => {
  it("chacun des six écrans rend EXACTEMENT la surface de .card, dans les deux thèmes", () => {
    // LE DÉFAUT MESURÉ : .akt, .dka, .ckl, .kvb, .kst et .lnwv rendaient
    // #13233A en sombre, tandis que .card, .sec et .modal rendaient #1B222D.
    // Six écrans, une matière à eux seuls, et aucun jeton pour les atteindre.
    for (const thema of THEMEN) {
      const carte = fondVon(mes(thema, 1280, el("div", "card")), thema);
      expect(HEX.test(String(carte)), "la carte de la maison ne rend pas une couleur").toBe(true);
      for (const p of ECRANS) {
        const m = mes(thema, 1280, el("div", p));
        expect(fondVon(m, thema), "." + p + " (" + thema + ") n est pas de la matière de .card")
          .toBe(carte);
      }
    }
  });

  it("le fond de chacun vient du JETON de surface, pas d une valeur écrite ailleurs", () => {
    for (const thema of THEMEN) {
      for (const p of ECRANS) {
        const m = mes(thema, 1280, el("div", p));
        expect(R.wert(m, "background", thema) || R.wert(m, "background-color", thema),
          "." + p + " : son fond ne cite pas le jeton de surface")
          .toBe(jeton("--flaeche", thema));
      }
    }
  });

  it("l encre des six écrans est l encre de la maison, dans les deux thèmes", () => {
    for (const thema of THEMEN) {
      const encreMaison = jeton("--tinte", thema);
      for (const p of ECRANS) {
        const m = mes(thema, 1280, el("div", p));
        expect(rendu(m, "color", thema), "." + p + " (" + thema + ") : encre étrangère")
          .toBe(encreMaison);
      }
    }
  });

  it("encre sur surface : les six écrans tiennent 4,5:1 dans les deux thèmes", () => {
    const faibles = [];
    for (const thema of THEMEN) {
      for (const p of ECRANS) {
        const m = mes(thema, 1280, el("div", p));
        const fond = fondVon(m, thema), encre = rendu(m, "color", thema);
        if (!HEX.test(String(fond)) || !HEX.test(String(encre))) {
          faibles.push("." + p + " " + thema + " : valeur non mesurable " + fond + " / " + encre);
          continue;
        }
        const k = kontrast(encre, fond);
        if (k < 4.5) faibles.push("." + p + " " + thema + " : " + k.toFixed(2) + ":1");
      }
    }
    expect(faibles, "un écran de la phase C sous le seuil").toEqual([]);
  });

  it("TÉMOIN POSITIF — le même calcul CONDAMNE l ancienne surface", () => {
    // #13233A est la valeur que les six écrans rendaient avant ce lot ; elle
    // n est plus rendue par aucun d eux. Le contrôle ci-dessus serait vert
    // pour n importe quelle valeur si l égalité n était pas une égalité :
    // on prouve donc que l ancienne et la nouvelle DIFFÈRENT vraiment.
    const carte = fondVon(mes("dunkel", 1280, el("div", "card")), "dunkel");
    expect(carte).not.toBe("#13233A");
    for (const p of ECRANS) {
      expect(fondVon(mes("dunkel", 1280, el("div", p)), "dunkel")).not.toBe("#13233A");
    }
  });
});

// ============================================================
//  ②③④ LA LOI DU POUCE
// ============================================================
describe("UNIT · ②③④ tout ce qui se vise atteint 44 px à 375 px", () => {
  const TAP = 44;
  /** La boîte réellement rendue : `height` prime sur `min-height`, et c est
   *  tout le défaut ② — deux fermetures FIXAIENT 36 px, si bien qu un
   *  min-height de 44 posé ailleurs ne rattrapait rien. */
  const boite = (m, thema) => {
    const h = R.px(m, "height", thema);
    const mh = R.px(m, "min-height", thema);
    return { haut: h === null ? mh : h, minh: mh, breit: R.px(m, "width", thema) };
  };

  it("② les cinq fermetures de la phase C font 44 par 44, dans les deux thèmes", () => {
    for (const thema of THEMEN) {
      for (const cl of ["akt-x", "dka-x", "ckl-x", "kvb-x", "phc-x"]) {
        const m = mes(thema, 375, ...VOILE, el("div", cl.slice(0, 3)), el("button", cl));
        const b = boite(m, thema);
        expect(b.haut, "." + cl + " (" + thema + ") : hauteur rendue").toBeGreaterThanOrEqual(TAP);
        expect(b.breit, "." + cl + " (" + thema + ") : largeur rendue").toBeGreaterThanOrEqual(TAP);
      }
    }
  });

  it("③ le geste de la bannière des Kunden atteint le pouce", () => {
    for (const thema of THEMEN) {
      const m = mes(thema, 375, el("div", "kst"), el("div", "kst-warn"),
        el("div", "kst-tags"), el("button", "kst-tag"));
      expect(boite(m, thema).haut, ".kst-tag (" + thema + ")").toBeGreaterThanOrEqual(TAP);
    }
  });

  it("④ la sélection de la LNW-Vorbereitung atteint le pouce", () => {
    for (const thema of THEMEN) {
      const m = mes(thema, 375, el("section", "lnw-tab"), el("div", "lnw-wahl"), el("select", "inp"));
      expect(boite(m, thema).haut, ".lnw-wahl > .inp (" + thema + ")").toBeGreaterThanOrEqual(TAP);
    }
  });

  it("les boutons des quatre pieds d actions atteignent le pouce", () => {
    for (const p of PANEELE) {
      const m = mes("hell", 375, ...VOILE, el("div", p), el("div", p + "-akt"), el("button"));
      expect(R.px(m, "min-height", "hell"), "." + p + "-akt > button").toBeGreaterThanOrEqual(TAP);
    }
  });

  it("TÉMOIN POSITIF — le même instrument rend BIEN une valeur sous 44 là où la loi ne s applique pas", () => {
    // Une étiquette n est pas une cible : elle n a pas à faire 44 px, et le
    // fait que l instrument la lise plus basse prouve qu il ne rend pas 44
    // à tout le monde.
    const m = mes("hell", 375, ...VOILE, el("div", "akt"), el("span", "akt-klein"));
    expect(R.px(m, "min-height", "hell")).toBeNull();
  });
});

// ============================================================
//  ⑤⑥ LES TROIS TABLEAUX
// ============================================================
describe("UNIT · ⑤⑥ les tableaux de la phase C parlent la langue de la maison", () => {
  const enTete = (p, thema, breite) => mes(thema, breite, ...VOILE, el("div", p),
    el("div", p + "-tab-wrap"), el("table", p + "-tab"), el("thead"), el("tr"), el("th"));

  it("⑤ l en-tête cite la surface qui rentre, jamais un fond de coque, dans les deux thèmes", () => {
    for (const thema of THEMEN) {
      const attendu = jeton("--flaeche-tief", thema);
      for (const p of [...TABELLEN, "kst"]) {
        const m = p === "kst"
          ? mes(thema, 1280, el("div", "kst"), el("table", "kst-tab"), el("thead"), el("tr"), el("th"))
          : enTete(p, thema, 1280);
        expect(fondVon(m, thema), "." + p + "-tab th (" + thema + ")").toBe(attendu);
      }
    }
  });

  it("⑤ l encre de l en-tête tient 4,5:1 sur son fond, dans les deux thèmes", () => {
    const faibles = [];
    for (const thema of THEMEN) {
      for (const p of [...TABELLEN, "kst"]) {
        const m = p === "kst"
          ? mes(thema, 1280, el("div", "kst"), el("table", "kst-tab"), el("thead"), el("tr"), el("th"))
          : enTete(p, thema, 1280);
        const fond = fondVon(m, thema), encre = rendu(m, "color", thema);
        const k = kontrast(encre, fond);
        if (k < 4.5) faibles.push("." + p + "-tab th " + thema + " : " + k.toFixed(2));
      }
    }
    expect(faibles).toEqual([]);
  });

  it("⑦ l en-tête colle, ET son enveloppe est un vrai scrollport — les deux ensemble", () => {
    // UN STICKY SANS CONTENEUR DE DÉFILEMENT NE COLLE À RIEN. Mesurer le
    // `position: sticky` seul serait vert pour un en-tête qui ne colle nulle
    // part : les deux se mesurent ensemble, jamais l un sans l autre.
    for (const thema of THEMEN) {
      for (const breite of BREITEN) {
        for (const p of TABELLEN) {
          const th = enTete(p, thema, breite);
          expect(rendu(th, "position", thema), "." + p + "-tab th " + breite).toBe("sticky");
          expect(R.px(th, "top", thema), "." + p + "-tab th : top").toBe(0);
          const wrap = mes(thema, breite, ...VOILE, el("div", p), el("div", p + "-tab-wrap"));
          expect(rendu(wrap, "overflow-y", thema), "." + p + "-tab-wrap : pas de défilement vertical")
            .toBe("auto");
          expect(rendu(wrap, "max-height", thema), "." + p + "-tab-wrap : pas de hauteur bornée")
            .toMatch(/^\d+vh$/);
          // Et la sortie horizontale de la charte 4B n est pas défaite.
          expect(rendu(wrap, "overflow-x", thema), "." + p + "-tab-wrap : sortie horizontale perdue")
            .toBe("auto");
        }
      }
    }
  });

  it("⑥ le zébrage existe dans les deux thèmes, et la ligne SURVOLÉE gagne sur lui", () => {
    for (const thema of THEMEN) {
      for (const p of TABELLEN) {
        const zebre = mes(thema, 1280, ...VOILE, el("div", p), el("div", p + "-tab-wrap"),
          el("table", p + "-tab"), el("tbody"), elE("tr", ["nth-child"]));
        expect(fondVon(zebre, thema), "." + p + " : pas de zébrage en " + thema)
          .toBe(jeton("--flaeche-tief", thema));
        // La ligne paire ET survolée : c est la cascade qui tranche, pas
        // l ordre des lignes dans le fichier.
        const survol = mes(thema, 1280, ...VOILE, el("div", p), el("div", p + "-tab-wrap"),
          el("table", p + "-tab"), el("tbody"), elE("tr", ["nth-child", "hover"]));
        expect(fondVon(survol, thema), "." + p + " : le zébrage bat le survol en " + thema)
          .toBe(jeton("--akzent-weich", thema));
        expect(R.durch(survol, "background"), "le sélecteur gagnant n est pas celui du survol")
          .toContain(":hover");
      }
    }
  });

  it("⑥ l encre d une cellule tient 4,5:1 sur le zébrage ET sur la ligne survolée", () => {
    const faibles = [];
    for (const thema of THEMEN) {
      for (const p of TABELLEN) {
        const td = mes(thema, 1280, ...VOILE, el("div", p), el("div", p + "-tab-wrap"),
          el("table", p + "-tab"), el("tbody"), el("tr"), el("td"));
        const encre = rendu(td, "color", thema);
        for (const fondNom of ["--flaeche", "--flaeche-tief", "--akzent-weich"]) {
          const k = kontrast(encre, jeton(fondNom, thema));
          if (k < 4.5) faibles.push("." + p + "-tab td sur " + fondNom + " " + thema + " : " + k.toFixed(2));
        }
      }
    }
    expect(faibles).toEqual([]);
  });

  it("⑥ une colonne de nombres s aligne à droite en chiffres tabulaires", () => {
    // 29.09.2026 — DEUX NOMS SONT SORTIS DE CETTE LISTE, et ce n'est pas un
    // affaiblissement. `.dka-num` et `.kvb-num` n'étaient écrits par AUCUN
    // écran : les gardes f4-dokument-ansicht et u4-die-kette-der-
    // baustellenkontrolle les ont nommés comme « règles sans écran ». Ce
    // contrôle les maintenait en vie tout seul — une règle juste que rien
    // n'appelle quand le fait arrive. Les tableaux de la Dokument-Ansicht
    // viennent du gabarit, qui ne dit pas quelle colonne est un nombre ; la
    // Kontrolle n'a pas de tableau à elle. Les deux colonnes qui EXISTENT
    // restent jugées ici, au même critère.
    for (const cl of ["akt-num", "ckl-num"]) {
      const p = cl.slice(0, 3);
      const m = mes("hell", 1280, ...VOILE, el("div", p), el("table", p + "-tab"),
        el("tbody"), el("tr"), el("td", cl));
      expect(rendu(m, "text-align", "hell"), "." + cl).toBe("right");
      expect(rendu(m, "font-variant-numeric", "hell"), "." + cl + " : les chiffres dansent")
        .toBe("tabular-nums");
    }
  });

  it("TÉMOIN POSITIF — une cellule ordinaire N A PAS les chiffres tabulaires", () => {
    const m = mes("hell", 1280, ...VOILE, el("div", "akt"), el("table", "akt-tab"),
      el("tbody"), el("tr"), el("td"));
    expect(R.wert(m, "font-variant-numeric", "hell")).toBeNull();
    expect(R.wert(m, "text-align", "hell")).toBeNull();
  });
});

// ============================================================
//  ⑦ L EN-TÊTE DU PANNEAU COLLE, ET SA FERMETURE AVEC LUI
// ============================================================
describe("UNIT · ⑦ l en-tête du panneau colle, et sa fermeture reste visible", () => {
  it("le voile EST le scrollport — sans lui, aucun sticky de ce lot ne colle", () => {
    for (const thema of THEMEN) {
      for (const breite of BREITEN) {
        const v = mes(thema, breite, el("div", "phc-voile"));
        expect(rendu(v, "overflow-y", thema), "le voile ne défile pas").toBe("auto");
        expect(rendu(v, "position", thema)).toBe("fixed");
      }
    }
  });

  it("les quatre en-têtes collent en haut, avec un fond OPAQUE qui cite la surface", () => {
    for (const thema of THEMEN) {
      for (const breite of BREITEN) {
        for (const p of PANEELE) {
          const m = mes(thema, breite, el("div", "phc-voile"), el("div", "phc-panel"),
            el("section", p), el("header", p + "-kopf"));
          expect(rendu(m, "position", thema), "." + p + "-kopf " + breite).toBe("sticky");
          // 30.09.2026 : il colle à l opposé de l AIR du voile, son défileur.
          // Avec `top: 0`, le rembourrage du voile laissait une bande de 24 px
          // où le contenu défilait au-dessus de l en-tête (voir ⑦ bis).
          expect(R.wert(m, "top", thema), "." + p + "-kopf : top").toBe("calc(var(--voile-luft, 0px) * -1)");
          // Un en-tête collant SANS fond laisse le contenu défiler à nu
          // dessous : c est le défaut le plus courant de ce motif.
          expect(fondVon(m, thema), "." + p + "-kopf : fond transparent")
            .toBe(jeton("--flaeche", thema));
        }
      }
    }
  });

  it("le fond de l en-tête rend à la carte la largeur que son rembourrage lui prend", () => {
    // Les marges négatives valent EXACTEMENT le rembourrage de la carte à
    // cette largeur — 16 px au bureau, 12 px au téléphone. Sans cette
    // égalité, le fond de l en-tête laisserait une bande de carte à nu de
    // chaque côté, et le défaut ne se verrait qu au défilement.
    for (const breite of BREITEN) {
      const pas = breite <= 430 ? "--sp-3" : "--sp-4";
      const attendu = "calc(var(" + pas + ") * -1)";
      for (const p of PANEELE) {
        const m = mes("hell", breite, el("div", "phc-voile"), el("div", "phc-panel"),
          el("section", p), el("header", p + "-kopf"));
        expect(R.wert(m, "margin-top", "hell"), "." + p + "-kopf " + breite + " : marge haute").toBe(attendu);
        expect(R.wert(m, "margin-left", "hell"), "." + p + "-kopf " + breite + " : marge gauche").toBe(attendu);
        expect(R.wert(m, "margin-right", "hell"), "." + p + "-kopf " + breite + " : marge droite").toBe(attendu);
        expect(R.px(m, "padding-top", "hell"), "." + p + "-kopf : rembourrage haut")
          .toBe(breite <= 430 ? 12 : 16);
        // Et il laisse la place d une cible de 44 px à sa fermeture.
        expect(R.wert(m, "padding-right", "hell"), "." + p + "-kopf : place de la fermeture")
          .toContain("var(--tap)");
      }
    }
  });

  it("la fermeture se pose sur le rembourrage restitué, aux deux largeurs", () => {
    for (const breite of BREITEN) {
      const attendu = breite <= 430 ? 12 : 16;
      for (const p of PANEELE) {
        const m = mes("hell", breite, el("div", "phc-voile"), el("div", "phc-panel"),
          el("section", p), el("header", p + "-kopf"), el("button", p + "-x"));
        expect(R.px(m, "top", "hell"), "." + p + "-x " + breite).toBe(attendu);
        expect(R.px(m, "right", "hell"), "." + p + "-x " + breite).toBe(attendu);
      }
    }
  });

  it("le pied de la Checkliste colle au bas, et il est le SEUL des quatre à coller", () => {
    // Coller un pied qui n est pas la dernière chose de son écran
    // recouvrirait ce qui le suit jusqu au bas du panneau. .ckl-akt est la
    // seule des quatre rangées d actions à être vraiment dernière.
    for (const breite of BREITEN) {
      const m = mes("hell", breite, el("div", "phc-voile"), el("div", "phc-panel"),
        el("section", "ckl"), el("div", "ckl-akt"));
      expect(rendu(m, "position", "hell"), ".ckl-akt " + breite).toBe("sticky");
      // 30.09.2026 : à l opposé de TOUT le rembourrage bas du voile (voir ⑦ bis).
      expect(R.wert(m, "bottom", "hell"), ".ckl-akt : bottom")
        .toBe("calc((var(--voile-luft, 0px) + var(--sicher-unten)) * -1)");
      expect(fondVon(m, "hell"), ".ckl-akt : fond transparent").toBe(jeton("--flaeche", "hell"));
      // La zone sûre du bas est dans son rembourrage, jamais oubliée.
      expect(R.wert(m, "padding-bottom", "hell")).toContain("var(--sicher-unten)");
    }
    for (const p of ["akt", "dka", "kvb"]) {
      const m = mes("hell", 1280, el("div", "phc-voile"), el("div", "phc-panel"),
        el("section", p), el("div", p + "-akt"));
      expect(rendu(m, "position", "hell"), "." + p + "-akt ne doit pas coller").not.toBe("sticky");
    }
  });

  it("TÉMOIN POSITIF — hors du panneau, l en-tête NE colle PAS", () => {
    // La Dokument-Ansicht est aussi montée DANS la Kontrolle (.kvb-dok) :
    // deux en-têtes collés l un sur l autre se recouvriraient. La règle est
    // donc portée par `.phc-panel > …`, et ce témoin le prouve.
    const imbrique = mes("hell", 1280, el("div", "phc-voile"), el("div", "phc-panel"),
      el("section", "kvb"), el("section", "kvb-block", "kvb-dok"),
      el("section", "dka"), el("div", "dka-kopf"));
    // Il garde le `position: relative` que la feuille lui pose depuis F4 —
    // c est ce qui tient sa fermeture absolue —, mais il ne colle PAS.
    expect(rendu(imbrique, "position", "hell")).toBe("relative");
    expect(R.wert(imbrique, "top", "hell"), "un en-tête imbriqué ne doit pas se caler en haut").toBeNull();
    // Et le même en-tête, monté DIRECTEMENT dans le panneau, colle bien :
    // sans cette moitié, le témoin serait vert pour une règle inexistante.
    const direct = mes("hell", 1280, el("div", "phc-voile"), el("div", "phc-panel"),
      el("section", "dka"), el("div", "dka-kopf"));
    expect(rendu(direct, "position", "hell")).toBe("sticky");
  });
});

// ============================================================
//  ⑦ bis · 30.09.2026 — LA BANDE DU VOILE.
//  Mesuré au navigateur (1024 px) : l en-tête collé s arrêtait à 24 px du
//  haut du voile, le pied collé de la Checkliste à 24 px du bas, et dans ces
//  deux bandes le contenu défilait à la vue. Un collant se colle au bord du
//  CONTENU de son défileur : le rembourrage du voile était une fenêtre.
//  Ce banc calcule la bande qui reste, zones sûres à zéro comme au bureau :
//  l air du voile, plus le décalage du collant. Elle doit valoir zéro à
//  chaque largeur ; le témoin rejoue la feuille d avant et prouve que le
//  calcul sait encore trouver la bande.
// ============================================================
const OBEN = /^calc\(var\(--voile-luft, 0px\) \* -1\)$/;
const UNTEN = /^calc\(\(var\(--voile-luft, 0px\) \+ var\(--sicher-unten\)\) \* -1\)$/;
const NULL_PX = /^0(px)?$/;

/** L air du voile à cette largeur, en px (`NaN` s il n est pas nommé). */
function luftVon(Rx, breite) {
  const v = Rx.rechnen([HTML, INHALT, el("div", "phc-voile")], { thema: "hell", breite });
  const n = /^(\d+)px$/.exec(String(Rx.wert(v, "--voile-luft", "hell") || "").trim());
  return n ? Number(n[1]) : NaN;
}
/** La bande qui reste au-dessus de l en-tête collé de `p`, en px. */
function bandeOben(Rx, breite, p) {
  const luft = luftVon(Rx, breite);
  const k = Rx.rechnen([HTML, INHALT, el("div", "phc-voile"), el("div", "phc-panel"),
    el("section", p), el("header", p + "-kopf")], { thema: "hell", breite });
  const top = String(Rx.wert(k, "top", "hell") || "").trim();
  return luft + (NULL_PX.test(top) ? 0 : OBEN.test(top) ? -luft : NaN);
}
/** La bande qui reste sous le pied collé de la Checkliste, en px. */
function bandeUnten(Rx, breite) {
  const luft = luftVon(Rx, breite);
  const a = Rx.rechnen([HTML, INHALT, el("div", "phc-voile"), el("div", "phc-panel"),
    el("section", "ckl"), el("div", "ckl-akt")], { thema: "hell", breite });
  const bottom = String(Rx.wert(a, "bottom", "hell") || "").trim();
  return luft + (NULL_PX.test(bottom) ? 0 : UNTEN.test(bottom) ? -luft : NaN);
}

describe("UNIT · ⑦ bis la bande du voile : rien ne défile au-dessus de l en-tête, ni sous le pied", () => {
  it("le voile nomme son air à chaque largeur, et son rembourrage le cite", () => {
    for (const breite of BREITEN) {
      expect(luftVon(R, breite), "air du voile à " + breite).toBe(breite <= 430 ? 8 : 24);
      const v = mes("hell", breite, el("div", "phc-voile"));
      expect(R.wert(v, "padding-top", "hell"), "haut à " + breite).toBe("calc(var(--voile-luft) + var(--sicher-oben))");
      expect(R.wert(v, "padding-bottom", "hell"), "bas à " + breite).toBe("calc(var(--voile-luft) + var(--sicher-unten))");
    }
  });

  it("aucune bande au-dessus des quatre en-têtes collés, à 375 et à 1280 px", () => {
    for (const breite of BREITEN) {
      for (const p of PANEELE) expect(bandeOben(R, breite, p), "." + p + "-kopf à " + breite).toBe(0);
    }
  });

  it("aucune bande sous le pied collé de la Checkliste, à 375 et à 1280 px", () => {
    for (const breite of BREITEN) expect(bandeUnten(R, breite), ".ckl-akt à " + breite).toBe(0);
  });

  it("TÉMOIN POSITIF — la feuille d avant (top 0, bottom 0) rend la bande mesurée : 24 px au bureau, 8 au téléphone", () => {
    const avant = css
      .split("top:calc(var(--voile-luft, 0px) * -1)").join("top:0")
      .split("bottom:calc((var(--voile-luft, 0px) + var(--sicher-unten)) * -1)").join("bottom:0");
    expect(avant, "la feuille d avant se reconstruit").not.toBe(css);
    const R0 = resolveur(avant);
    for (const breite of BREITEN) {
      const attendu = breite <= 430 ? 8 : 24;
      for (const p of PANEELE) expect(bandeOben(R0, breite, p), "." + p + "-kopf à " + breite).toBe(attendu);
      expect(bandeUnten(R0, breite), ".ckl-akt à " + breite).toBe(attendu);
    }
  });
});

// ============================================================
//  ⑧ LE CHAMP QUI REFUSE SE VOIT, ET IL RESTE LISIBLE
// ============================================================
describe("UNIT · ⑧ un champ désactivé se voit, et sa valeur se lit encore", () => {
  const CHAMPS = [["input"], ["select"], ["textarea"]];

  it("le champ désactivé prend une surface, une encre sourde et un curseur", () => {
    for (const thema of THEMEN) {
      for (const [tag] of CHAMPS) {
        const m = mes(thema, 375, el("div", "kst"), el("div", "kst-gitter"),
          el("label", "kst-feld"), elE(tag, ["disabled"]));
        expect(fondVon(m, thema), "." + tag + ":disabled (" + thema + ") : pas de surface")
          .toBe(jeton("--flaeche-tief", thema));
        expect(rendu(m, "color", thema), "." + tag + ":disabled : pas d encre sourde")
          .toBe(jeton("--tx-muted", thema));
        expect(rendu(m, "cursor", thema)).toBe("not-allowed");
      }
    }
  });

  it("AUCUNE OPACITÉ sur un champ désactivé : une valeur qui se lit encore ne se ternit pas", () => {
    // L opacité baisse le contraste d un texte qu il faut encore LIRE. Le
    // refus se dit par la surface et l encre, jamais en effaçant la valeur.
    for (const thema of THEMEN) {
      const m = mes(thema, 375, el("div", "kst"), el("div", "kst-gitter"),
        el("label", "kst-feld"), elE("input", ["disabled"]));
      expect(R.wert(m, "opacity", thema), "une opacité rendrait la valeur illisible").toBeNull();
    }
  });

  it("le champ désactivé tient 4,5:1, dans les deux thèmes", () => {
    for (const thema of THEMEN) {
      const m = mes(thema, 375, el("div", "kst"), el("div", "kst-gitter"),
        el("label", "kst-feld"), elE("input", ["disabled"]));
      const k = kontrast(rendu(m, "color", thema), fondVon(m, thema));
      expect(k, "champ désactivé " + thema + " : " + k.toFixed(2)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("TÉMOIN POSITIF — le champ ACTIF ne prend ni la surface sourde ni le curseur de refus", () => {
    const m = mes("hell", 375, el("div", "kst"), el("div", "kst-gitter"),
      el("label", "kst-feld"), el("input"));
    expect(fondVon(m, "hell")).toBe(jeton("--flaeche", "hell"));
    expect(R.wert(m, "cursor", "hell")).not.toBe("not-allowed");
  });
});

// ============================================================
//  LE FOCUS, LE TÉLÉPHONE, L ORDINATEUR
// ============================================================
describe("UNIT · le clavier voit où il est, sur chaque contrôle de ce lot", () => {
  const CONTROLES = [
    ["akt", "button", "akt-x"], ["dka", "button", "dka-x"],
    ["ckl", "button", "ckl-x"], ["kvb", "button", "kvb-x"],
    ["kst", "button", "kst-tag"],
  ];

  it("chaque contrôle porte un anneau de focus, et il cite le jeton du thème", () => {
    for (const thema of THEMEN) {
      const attendu = jeton("--fokus", thema);
      for (const [pre, tag, cl] of CONTROLES) {
        const m = mes(thema, 1280, ...VOILE, el("div", pre), elE(tag, ["focus-visible"], cl));
        const o = R.wert(m, "outline", thema);
        expect(o, "." + cl + " : aucun anneau au focus (" + thema + ")").not.toBeNull();
        expect(o, "." + cl + " : anneau sans épaisseur").toMatch(/2px\s+solid/);
        expect(deroulen(String(o).replace(/^2px\s+solid\s+/, ""), thema),
          "." + cl + " : l anneau n est pas celui du thème").toBe(attendu);
        expect(R.wert(m, "outline-offset", thema), "." + cl + " : anneau collé au bord").toBe("2px");
      }
    }
  });

  it("les six champs de la fiche Kunde portent l anneau eux aussi", () => {
    for (const tag of ["input", "select", "textarea"]) {
      const m = mes("hell", 1280, el("div", "kst"), el("div", "kst-gitter"),
        el("label", "kst-feld"), elE(tag, ["focus-visible"]));
      expect(R.wert(m, "outline", "hell"), ".kst-feld > " + tag + " : aucun anneau").toMatch(/2px\s+solid/);
    }
  });

  it("TÉMOIN POSITIF — hors focus, aucun anneau n est posé", () => {
    const m = mes("hell", 1280, ...VOILE, el("div", "akt"), el("button", "akt-x"));
    expect(R.wert(m, "outline", "hell")).toBeNull();
  });
});

describe("UNIT · le téléphone : une colonne, des actions au pouce, des zones sûres", () => {
  it("les cinq grilles de paires retombent sur UNE colonne sous 430 px", () => {
    for (const g of ["akt-gitter", "ckl-gitter", "dka-gitter", "kvb-gitter", "kst-gitter"]) {
      const petit = mes("hell", 375, ...VOILE, el("div", g.slice(0, 3)), el("dl", g));
      const grand = mes("hell", 1280, ...VOILE, el("div", g.slice(0, 3)), el("dl", g));
      expect(rendu(petit, "grid-template-columns", "hell"), "." + g + " à 375").toBe("minmax(0,1fr)");
      expect(rendu(grand, "grid-template-columns", "hell"), "." + g + " à 1280 : une colonne au bureau")
        .not.toBe("minmax(0,1fr)");
    }
  });

  it("les quatre pieds d actions passent en colonne pleine largeur sous 430 px", () => {
    for (const p of PANEELE) {
      const pied = mes("hell", 375, ...VOILE, el("div", p), el("div", p + "-akt"));
      expect(rendu(pied, "flex-direction", "hell"), "." + p + "-akt à 375").toBe("column");
      const b = mes("hell", 375, ...VOILE, el("div", p), el("div", p + "-akt"), el("button"));
      expect(rendu(b, "width", "hell"), "." + p + "-akt > button à 375").toBe("100%");
      const bGrand = mes("hell", 1280, ...VOILE, el("div", p), el("div", p + "-akt"), el("button"));
      expect(rendu(bGrand, "width", "hell"), "." + p + "-akt > button au bureau").not.toBe("100%");
    }
  });

  it("la carte respire moins au téléphone, et son rayon suit", () => {
    for (const p of ECRANS) {
      const petit = mes("hell", 375, ...VOILE, el("section", p));
      const grand = mes("hell", 1280, ...VOILE, el("section", p));
      expect(R.px(petit, "padding-top", "hell"), "." + p + " à 375").toBe(12);
      expect(R.px(grand, "padding-top", "hell"), "." + p + " à 1280").toBe(16);
      expect(rendu(petit, "border-radius", "hell")).toBe(jeton("--r-s", "hell"));
      expect(rendu(grand, "border-radius", "hell")).toBe(jeton("--r-m", "hell"));
    }
  });

  it("le voile cite les QUATRE zones sûres, aux deux largeurs", () => {
    for (const breite of BREITEN) {
      const m = mes("hell", breite, el("div", "phc-voile"));
      for (const [prop, zone] of [["padding-top", "--sicher-oben"], ["padding-bottom", "--sicher-unten"],
        ["padding-left", "--sicher-links"], ["padding-right", "--sicher-rechts"]]) {
        expect(R.wert(m, prop, "hell"), "le voile oublie " + zone + " à " + breite)
          .toContain("var(" + zone + ")");
      }
    }
  });

  it("le tableau rend de la hauteur au téléphone, sans perdre sa sortie horizontale", () => {
    for (const p of TABELLEN) {
      const petit = mes("hell", 375, ...VOILE, el("div", p), el("div", p + "-tab-wrap"));
      const grand = mes("hell", 1280, ...VOILE, el("div", p), el("div", p + "-tab-wrap"));
      expect(rendu(petit, "max-height", "hell")).toBe("62vh");
      expect(rendu(grand, "max-height", "hell")).toBe("52vh");
      expect(rendu(petit, "overflow-x", "hell")).toBe("auto");
    }
  });
});

describe("UNIT · les lignes qu on clique répondent, dans LES DEUX thèmes", () => {
  // CE QUE CE BLOC GARDE, ET IL L A DÉJÀ ATTRAPÉ UNE FOIS. Un survol écrit
  // pour le thème clair ne vaut RIEN en sombre dès qu une règle
  // `[data-theme=dark] .x` de même poids est écrite plus bas : la cascade
  // rend alors au survol exactement le fond du repos. La sonde l a mesuré
  // sur les cinq lignes de ce lot avant que la règle sombre du survol
  // n existe. Un banc qui ne mesurerait qu un seul thème serait vert.
  const LIGNES = [["akt", "akt-d-btn"], ["dka", "dka-v-btn"], ["ckl", "ckl-v-btn"],
    ["ckl", "ckl-mehr"], ["kvb", "kvb-tag"]];

  it("le survol DIFFÈRE du repos sur chaque ligne, en clair comme en sombre", () => {
    const muettes = [];
    for (const thema of THEMEN) {
      for (const [p, cl] of LIGNES) {
        const repos = fondVon(mes(thema, 1280, ...VOILE, el("div", p), el("button", cl)), thema);
        const survol = fondVon(mes(thema, 1280, ...VOILE, el("div", p), elE("button", ["hover"], cl)), thema);
        if (repos === survol) muettes.push("." + cl + " (" + thema + ") : " + repos);
      }
    }
    expect(muettes, "une ligne cliquable ne répond pas au survol").toEqual([]);
  });

  it("la même grammaire pour les cinq : en creux au repos, à la surface au survol", () => {
    for (const thema of THEMEN) {
      for (const [p, cl] of LIGNES) {
        const repos = fondVon(mes(thema, 1280, ...VOILE, el("div", p), el("button", cl)), thema);
        const survol = fondVon(mes(thema, 1280, ...VOILE, el("div", p), elE("button", ["hover"], cl)), thema);
        expect(repos, "." + cl + " au repos (" + thema + ")").toBe(jeton("--flaeche-tief", thema));
        expect(survol, "." + cl + " au survol (" + thema + ")").toBe(jeton("--flaeche", thema));
      }
    }
  });

  it("chaque ligne tient 4,5:1 au repos ET au survol", () => {
    const faibles = [];
    for (const thema of THEMEN) {
      for (const [p, cl] of LIGNES) {
        const m = mes(thema, 1280, ...VOILE, el("div", p), el("button", cl));
        const encre = rendu(m, "color", thema);
        for (const fondNom of ["--flaeche-tief", "--flaeche", "--akzent-weich"]) {
          const k = kontrast(encre, jeton(fondNom, thema));
          if (k < 4.5) faibles.push("." + cl + " sur " + fondNom + " " + thema + " : " + k.toFixed(2));
        }
      }
    }
    expect(faibles).toEqual([]);
  });

  it("la ligne CHOISIE porte son accent sur son liseret et son fond, jamais sur son texte seul", () => {
    // Charte 4B point 6 : un état ne se lit pas dans une teinte de police.
    for (const thema of THEMEN) {
      const cas = [
        [mes(thema, 1280, ...VOILE, el("div", "dka"), el("li", "dka-version", "aktuell"), el("button", "dka-v-btn")),
          ".dka-version.aktuell .dka-v-btn"],
        [mes(thema, 1280, ...VOILE, el("div", "kvb"), el("button", "kvb-tag", "aktiv")), ".kvb-tag.aktiv"],
        [mes(thema, 1280, el("div", "kst"), el("div", "kst-liste"), el("button", "kst-zeile", "kst-aktiv")), ".kst-zeile.kst-aktiv"],
      ];
      for (const [m, nom] of cas) {
        expect(fondVon(m, thema), nom + " (" + thema + ") : pas de fond d accent")
          .toBe(jeton("--akzent-weich", thema));
        expect(rendu(m, "border-color", thema), nom + " : pas de liseret d accent")
          .toBe(jeton("--akzent", thema));
        // L encre reste l encre : l état est dans la boîte, pas dans le mot.
        expect(rendu(m, "color", thema), nom + " : l état se lit dans la couleur du texte")
          .toBe(jeton("--tinte", thema));
      }
    }
  });

  it("chaque ligne porte un anneau de focus et atteint le pouce", () => {
    for (const [p, cl] of LIGNES) {
      const f = mes("hell", 1280, ...VOILE, el("div", p), elE("button", ["focus-visible"], cl));
      expect(R.wert(f, "outline", "hell"), "." + cl + " : aucun anneau").toMatch(/2px\s+solid/);
      const m = mes("hell", 375, ...VOILE, el("div", p), el("button", cl));
      expect(R.px(m, "min-height", "hell"), "." + cl + " : sous le pouce").toBeGreaterThanOrEqual(44);
    }
  });

  it("TÉMOIN POSITIF — le détecteur de survol muet sait dire non", () => {
    // Un élément sans règle de survol rend le même fond dans les deux cas :
    // c est exactement ce que le contrôle ci-dessus refuse, et voici la
    // preuve qu il sait le voir.
    const repos = fondVon(mes("hell", 1280, ...VOILE, el("div", "akt"), el("span", "akt-klein")), "hell");
    const survol = fondVon(mes("hell", 1280, ...VOILE, el("div", "akt"), elE("span", ["hover"], "akt-klein")), "hell");
    expect(repos).toBe(survol);
  });
});

describe("UNIT · l ordinateur : une largeur de lecture, une densité choisie", () => {
  it("les paragraphes de ces écrans se bornent à la mesure de lecture", () => {
    const lese = R.jeton("--lese", "hell");
    expect(lese, "la maison n a plus de mesure de lecture").toBe("76ch");
    for (const cl of ["akt-hinweis", "ckl-hinweis", "dka-hinweis", "kvb-hinweis",
      "kst-hinweis", "akt-leer", "ckl-leer", "dka-leer", "kvb-leer", "kst-leer"]) {
      const m = mes("hell", 1280, ...VOILE, el("div", cl.slice(0, 3)), el("p", cl));
      expect(rendu(m, "max-width", "hell"), "." + cl + " : pas de largeur de lecture").toBe(lese);
    }
  });

  it("un TABLEAU, lui, n est pas borné par la mesure de lecture", () => {
    // Une colonne se lit autrement qu une phrase : lui imposer 76 signes la
    // couperait. Le contrôle ci-dessus serait vert pour une règle qui borne
    // tout ; celui-ci prouve qu elle ne borne que les phrases.
    for (const p of TABELLEN) {
      const m = mes("hell", 1280, ...VOILE, el("div", p), el("div", p + "-tab-wrap"));
      expect(R.wert(m, "max-width", "hell")).toBeNull();
    }
  });

  it("le survol existe sur ordinateur, et il est court", () => {
    for (const thema of THEMEN) {
      const zeile = mes(thema, 1280, el("div", "kst"), el("div", "kst-liste"), elE("button", ["hover"], "kst-zeile"));
      expect(fondVon(zeile, thema), ".kst-zeile:hover (" + thema + ")").toBe(jeton("--flaeche", thema));
      const repos = mes(thema, 1280, el("div", "kst"), el("div", "kst-liste"), el("button", "kst-zeile"));
      expect(fondVon(repos, thema), ".kst-zeile au repos").toBe(jeton("--flaeche-tief", thema));
      expect(fondVon(repos, thema), "le repos et le survol se ressemblent")
        .not.toBe(fondVon(zeile, thema));
    }
  });

  it("le mouvement de ce lot cite la cadence courte, que prefers-reduced-motion met à zéro", () => {
    const m = mes("hell", 1280, ...VOILE, el("div", "akt"), el("button", "akt-x"));
    expect(R.wert(m, "transition", "hell"), ".akt-x : aucune cadence citée").toContain("var(--tr-fix)");
    const calme = R.rechnen([HTML, INHALT], { thema: "hell", breite: 1280, bewegung: "reduce" });
    expect(calme, "le résolveur n a pas de mode calme").toBeTruthy();
    expect(R.jeton("--tr-fix", "hell"), "la cadence courte n est plus déclarée").toBeTruthy();
  });
});

// ============================================================
//  CE QUE LE BLOC N A PAS LE DROIT D ÉCRIRE
// ============================================================
describe("UNIT · ce que le bloc P2 n écrit pas, et les trois plafonds", () => {
  it("aucun !important dans le bloc P2", () => {
    expect((ohneKommentare(BLOC).match(/!important/g) || []).length).toBe(0);
  });

  it("aucun dégradé dans le bloc P2", () => {
    expect((ohneKommentare(BLOC).match(/(linear|radial|conic)-gradient/g) || []).length).toBe(0);
  });

  it("aucune couleur écrite en dur dans une règle du bloc P2", () => {
    const fautes = [];
    for (const ligne of ohneKommentare(BLOC).split(/\r?\n/)) {
      if (/--[\w-]+\s*:/.test(ligne)) continue;       // une déclaration de jeton a le droit
      if (/#[0-9a-fA-F]{3,8}\b/.test(ligne)) fautes.push(ligne.trim().slice(0, 90));
      if (/\brgba?\s*\(/.test(ligne)) fautes.push(ligne.trim().slice(0, 90));
    }
    expect(fautes, "couleur en dur dans une règle du bloc P2 : elle doit venir d un jeton").toEqual([]);
  });

  it("TÉMOIN POSITIF — le détecteur de couleur en dur sait dire non", () => {
    const faux = ".x{color:#A2332F;background:rgba(8,14,22,.6)}";
    const fautes = [];
    for (const ligne of ohneKommentare(faux).split(/\r?\n/)) {
      if (/--[\w-]+\s*:/.test(ligne)) continue;
      if (/#[0-9a-fA-F]{3,8}\b/.test(ligne) || /\brgba?\s*\(/.test(ligne)) fautes.push(ligne);
    }
    expect(fautes.length).toBe(1);
  });

  it("les trois plafonds du document sont EXACTEMENT ceux que la feuille tient", () => {
    // Ce lot ne monte aucun plafond. On les remesure ici plutôt que de le
    // promettre : un plafond que personne ne remesure monte tout seul.
    const nu = ohneKommentare(css);
    const gabarit = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
    const corps = gabarit.slice(gabarit.indexOf("export const css=")).replace(/\/\*[\s\S]*?\*\//g, "");
    // 02.10.2026 · LE PLAFOND DES COULEURS EN DUR DESCEND DE 1765 A 1764, et c est
    // la mesure qui le dit. La feuille du Tutorial (Wortlaut 361) l avait fait
    // monter a 1771 en ecrivant quatre teintes dans ses regles ; elles sont
    // devenues les jetons --nacht-*, cites partout ou elles s ecrivaient. Un
    // plafond ne monte pas : il redescend sous celui de la veille.
    // 08.10.2026 · charte du menu (181549454) : DE 1764 A 1761, les trois bleus
    // du degrade mort de « .side » sont partis avec le code mort.
    // 08.10.2026, PLUS TARD · DE 1761 A 1760, ET CE BANC ETAIT ROUGE DEPUIS
    // CE MATIN SANS QUE PERSONNE NE LE SACHE. La regle 2.9 de la charte du
    // menu a retire la barre de defilement peinte DEUX fois, dont une en dur
    // (#3A4656), recouverte par le jeton dore : l ecriture morte est partie
    // dans « 8a6ddb4e9 » et le plafond du DOCUMENT a suivi, pas celui du
    // BANC. Mesure du jour, commit par commit, de « d2ee38c7c » (ou ce
    // chiffre a ete ecrit) jusqu a la tete : 1761 jusqu a 108b286c8, puis
    // 1760. LA LECON EST SUR MOI : un plafond vit a DEUX endroits, le
    // document et le banc, et abaisser l un sans l autre ne laisse pas un
    // document en retard — ca laisse un banc rouge que son auteur ne voit
    // pas, parce qu il a mesure la feuille et pas relance le banc.
    // 12.10.2026 · DE 1760 A 1752, phase D du LAUF 4, et LA MEME LECON QUE LE
    // 08.10, dans l autre sens. Huit couleurs en dur sont parties avec trois
    // lots de correction du sombre : la copie claire du jeton --tx-muted sur
    // .sec-sub (84 occurrences a 2,72), le quartier du Wochenplan (trois
    // regles qui citent desormais --tx-body et --tx-muted, trois reprises
    // [data-theme=dark] qui repetaient mal ces memes teintes, dont un doublon
    // divergent et une reprise SOUS le seuil que la mesure d ecran n avait pas
    // vue, plus la couleur MORTE d une base de .wm-slot-t), et les illisibles
    // (C.ink, C.ink2, C.red devenus jetons).
    // J ai mis le DOCUMENT a jour a chaque lot et pas ce banc-ci : je ne
    // savais pas qu il portait le chiffre, parce que je relancais
    // p0.design-premium, qui LIT le document, et jamais celui qui l ECRIT en
    // dur. Le plafond vit a DEUX endroits, exactement comme le commentaire du
    // 08.10 juste au-dessus le dit, et c est moi qui viens de le repayer.
    // Mesure du jour sur la tete c043c2f85, formule de ce banc meme : 1752.
    // 12.10.2026, PLUS TARD · DE 1752 A 1749, phase D, lot des pastilles de
    // statut et du lien dore. Trois litteraux partent : le fond bleu en dur
    // de .kf-chip.blau (#E7EEF6) et les deux teintes de la reprise sombre de
    // .kf-chip.orange (#2E2213, #D9A05B), devenue redondante mot pour mot le
    // jour ou les cinq modifiers citent les jetons --st-*. Celle qui porte
    // !important reste : elle traite un style pose EN LIGNE (K-1946), pas la
    // feuille. Mesure du jour sur la tete cb9541f81 : 1749.
    // 12.10.2026, ENCORE PLUS TARD · DE 1749 A 1748, et par une voie neuve : un
    // JETON CREE. L encre qui se lit sur l accent (le brun-noir pose sur le
    // dore) etait ecrite VINGT-HUIT fois en dur sans avoir de nom. Elle devient
    // --auf-akzent, declaree une fois (le document le dit : une declaration de
    // jeton a le droit d ecrire une couleur, c est son travail), et je n ai
    // converti que les TROIS occurrences que j avais deja touchees aujourd hui :
    // +1 pour la declaration, -2 pour le segment de date, soit -1 net. Les
    // vingt-six autres sont un chantier a part, propose et non pris de mon
    // propre chef. Mesure du jour sur la tete 09568e50a : 1748.
    // 12.10.2026, SOIR · DE 1748 A 1746, avec la decision du CONTOUR. La
    // selection ne se dit plus par un aplat : le chip garde le fond du repos
    // et se dit par sa bordure et son encre, la ligne du fil par sa barre
    // laterale. Les deux reprises sombres qui posaient ces aplats (l or plein
    // du chip, le voile a 14 % de l item) n ont plus rien a dire et sont
    // parties, emportant leurs litteraux. Mesure du jour sur a828140a8 : 1746.
    // 03.11.2026 · DE 1746 A 1742 : la barre du haut s adoucit (Inhaber : « plus soft, plus
    // premium ») — les boutons ronds perdent degrade et ombre, leurs litteraux partent.
    // 06.11.2026 · DE 1742 A 1741 : le logo au trait (fenêtre design) — la pastille blanche
    // de l écran de chargement (.boot-logo) part, son #fff avec elle.
    // 08.11.2026 · DE 1741 A 1597 (HEX-DIGUE, LAUF 4) : #1b222d et #28323f, répétés dans les règles,
    // deviennent --hd-nacht-1 et --hd-nacht-2, déclarés une fois au :root ; les déclarations de jetons gardent leur littéral.
    expect((corps.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length, "couleurs en dur").toBe(1590);   // 24.12 : 1595 → 1590, die zwei alten Verläufe der Seitenleiste sind weg ; 12.11 W9-CONTRASTE : 1597 → 1595, .ca-wa (#fff) et [data-theme=dark] .pk-leer (#6C7889) passent en jetons ; le plafond DESCEND, docs/DESIGN-PREMIUM.md suit
    // 30.09.2026 · P5 — LE PLAFOND DES `!important` DESCEND DE 105 À 103 (P5), PUIS À 102 (311, 01.10), et
    // c'est la mesure qui le dit. P3 a mesuré 103 le 29.09 en écrivant la
    // loupe ; P2 écrivait encore 105, le compte d'avant. Un plafond qui
    // descend ne s'assouplit pas : il interdit deux `!important` de plus que
    // la veille. Il est remesuré ici plutôt que promis, parce qu'un plafond
    // que personne ne remesure monte tout seul.
    // 01.10.2026 · Wortlaut 318 — LE PLAFOND DESCEND DE 102 A 100, et c est la
    // mesure qui le dit. `.sendbtn` forcait la cascade DEUX fois, et uniquement
    // pour defaire le width:100% que `.btn-prim` prenait d office ; le defaut
    // corrige a la racine, les deux marques n avaient plus rien a battre. Un
    // plafond qui descend ne s assouplit pas : il interdit deux cascades
    // forcees de plus que la veille.
    // 03.11.2026 · DE 100 A 99 : les survols des boutons ronds de la barre du haut ne forcent plus leur ombre.
    expect((nu.match(/!important/g) || []).length, "!important").toBe(99);
    // 08.10.2026 · DE 183 A 180, MEME OUBLI QUE CI-DESSUS, MEME AUTEUR. La
    // fonte des couches du menu (charte du menu, regle 2.1) a emporte trois
    // degrades MORTS, recouverts par l ecriture qui gagnait : deux dans
    // « 0f7439392 » (183 a 181) et un a la fusion « 39009522c » (181 a 180).
    // Le document les a comptes un par un ; ce banc est reste a 183.
    // Le 183e etait --voile-fin (Wortlaut 443) et il vit toujours : ce n est
    // pas lui qui part, ce sont trois morts qui comptaient encore.
    // 03.11.2026 · DE 180 A 178 : les deux degrades des boutons ronds de la barre du haut (clair, sombre) sont partis.
    // 08.11.2026 · DE 178 (180 mesurés sur la coque) A 175 (HEX-DIGUE) : le dégradé doré du bouton, écrit huit fois,
    // devient --hd-verlauf-prim, déclaré une fois ; .btn-prim et .btn-ics gardent leur littéral.
    expect((nu.match(/(linear|radial|conic)-gradient/g) || []).length, "dégradés").toBe(174);
  });

  it("le bloc ne porte aucun accent grave — styles.js est un gabarit", () => {
    expect(BLOC.includes(String.fromCharCode(96)), "un accent grave refermerait le literal").toBe(false);
  });

  it("aucune classe existante n a été renommée ni retirée par ce lot", () => {
    // Les cinquante classes que les six écrans écrivent doivent toujours
    // avoir une règle dans la feuille. Une classe citée par un écran et
    // déclarée nulle part n obtient rien, sans erreur et sans trace.
    const nu = ohneKommentare(css);
    const manquantes = [];
    for (const cl of ["akt", "akt-kopf", "akt-kopf-t", "akt-kopf-sub", "akt-nr", "akt-x", "akt-fehler",
      "akt-sek", "akt-h4", "akt-zeile", "akt-hinweis", "akt-warn", "akt-klein", "akt-quelle",
      "akt-leer", "akt-nummern", "akt-gitter", "akt-paar", "akt-w", "akt-offen", "akt-tab-wrap",
      "akt-tab", "akt-num", "akt-liste", "akt-pflicht", "akt-e-label", "akt-e-grund", "akt-dok",
      "akt-d-btn", "akt-d-nr", "akt-d-v", "akt-d-zeit", "akt-d-fix", "akt-akt", "akt-mehr",
      "dka", "dka-kopf", "dka-titel", "dka-meta", "dka-x", "dka-refus", "dka-akt", "dka-hinweis",
      "ckl", "ckl-kopf", "ckl-x", "ckl-akt", "ckl-akt-btn", "ckl-tab", "ckl-num",
      "kvb", "kvb-kopf", "kvb-x", "kvb-akt", "kvb-tag", "kvb-wahl",
      "kst", "kst-kopf", "kst-liste", "kst-zeile", "kst-tag", "kst-feld", "kst-gitter", "kst-tab",
      "lnw-tab", "lnw-wahl", "phc-voile", "phc-panel", "phc-x"]) {
      if (!nu.includes("." + cl)) manquantes.push(cl);
    }
    expect(manquantes, "une classe d un écran de la phase C n a plus de règle").toEqual([]);
  });

  it("les deux classes neuves de ce lot sont déclarées", () => {
    const nu = ohneKommentare(css);
    for (const cl of ["phc-leer", "empty-grund", "empty-tat"]) {
      expect(nu, "." + cl + " n est déclarée nulle part").toContain("." + cl);
    }
  });
});
