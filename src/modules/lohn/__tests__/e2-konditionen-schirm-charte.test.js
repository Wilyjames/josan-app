// ============================================================
//  30.09.2026 · PHASE E, MISSION E2 — L'ÉCRAN « KONDITIONEN MIT GÜLTIG-AB » :
//  CHARTE 4B, TÉLÉPHONE, BUREAU, SOMBRE, CINQ LANGUES ET ANCRES.
//
//  ============================================================
//  UN BANC N'EST PAS UN NAVIGATEUR, ET CE BANC LE DIT.
//
//  Le dépôt n'a ni jsdom ni @testing-library : aucun composant ne se rend
//  ici. Ce banc fait ce que font ses frères (U5, F4) — il PINCE la règle CSS
//  dans `styles.js` et la CROISE avec la structure JSX réelle : même classe,
//  même point de rupture, même jeton. C'est un fait mécanique, vérifiable
//  sans navigateur.
//
//  CE QU'IL NE PROUVE PAS, et qui reste dû à une sonde d'écran : le rendu en
//  pixels à 375 px sur un vrai téléphone, le contraste réellement peint, et
//  qu'aucune règle d'un autre fichier ne vienne écraser celles-ci. Écrire
//  « PASS · écran vérifié » d'après ce banc serait un faux vert de plus.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../../../styles.js";
import auto from "../../../i18n.auto.js";
import { KONDITION_ARTEN, KONDITION_ART_LABEL, konditionFehler } from "../konditionen.js";

const SRC = path.resolve(process.cwd(), "src");
const JSX = fs.readFileSync(path.join(SRC, "modules/lohn/components/KonditionenGueltigAb.jsx"), "utf8");
const STYLES_SRC = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Le bloc SOURCE de la livraison. On lit la SOURCE et non `css` : après
 *  interpolation, un `${C.prim}` est devenu un hex, et on ne saurait plus
 *  distinguer une couleur du thème d'une couleur écrite en dur — ce que la
 *  charte 4B interdit (point 1). */
const BLOC = (() => {
  const marque = STYLES_SRC.indexOf("== ANKER-E2-KONDITIONEN ==");
  expect(marque, "le bloc nommé de E2 est introuvable dans styles.js").toBeGreaterThan(-1);
  const debut = STYLES_SRC.lastIndexOf("/*", marque);
  const ende = STYLES_SRC.indexOf("---- fin ANKER-E2-KONDITIONEN ----", marque);
  expect(ende, "le bloc n'est pas refermé par sa marque de fin").toBeGreaterThan(debut);
  return STYLES_SRC.slice(debut, ende);
})();

/** Les classes que le JSX pose réellement — jamais les `data-testid` : un
 *  banc qui exige une règle CSS pour une poignée de sonde rougit sur du code
 *  juste. */
const classesDuJsx = (jsx) => {
  const out = new Set();
  const ajoute = (brut) => {
    for (const mot of String(brut || "").split(/[\s+]+/)) {
      const c = mot.replace(/[{}"'`()?:]/g, "").trim();
      if (c && !c.includes("$") && !c.includes(".")) out.add(c);
    }
  };
  for (const m of jsx.matchAll(/className=(?:"([^"]*)"|\{([^{}]*)\})/g)) {
    if (m[1] != null) { ajoute(m[1]); continue; }
    for (const lit of String(m[2]).matchAll(/["'`]([^"'`]*)["'`]/g)) ajoute(lit[1]);
  }
  return out;
};

// ------------------------------------------------------------
describe("E2 écran ① · toute classe posée est DÉCLARÉE, et aucune règle ne vit pour rien", () => {
  it("le balayage voit bien l'écran — sinon il rendrait vert sur rien", () => {
    expect(JSX.length).toBeGreaterThan(6000);
    expect(classesDuJsx(JSX).size).toBeGreaterThan(12);
  });

  it("chaque classe `.kge-*` du JSX existe dans la feuille de style", () => {
    const manquantes = [...classesDuJsx(JSX)]
      .filter((c) => c === "kge" || c.startsWith("kge-"))
      .filter((c) => !css.includes("." + c));
    expect(manquantes, `classes posées sans règle : ${manquantes.join(", ")}`).toEqual([]);
  });

  it("et réciproquement, aucune règle `.kge-*` n'est écrite pour rien", () => {
    const declarees = new Set();
    for (const m of BLOC.matchAll(/\.(kge[a-z0-9-]*[a-z0-9])\b/g)) declarees.add(m[1]);
    const posees = classesDuJsx(JSX);
    const mortes = [...declarees].filter((c) => !posees.has(c));
    expect(mortes, `règles sans écran : ${mortes.join(", ")}`).toEqual([]);
  });

  it("les classes de la maison qu'il emprunte existent déjà, il n'en invente aucune", () => {
    for (const c of ["card", "inp", "num", "wchip", "btn-prim", "btn-ghost", "btn-danger"]) {
      expect(css.includes("." + c), `la classe .${c} n'existe pas`).toBe(true);
      expect(JSX.includes(c), `l'écran ne pose pas .${c}`).toBe(true);
    }
  });
});

// ------------------------------------------------------------
describe("E2 écran ② · charte 4B — jetons du thème, zéro couleur en dur, zéro !important", () => {
  it("aucune couleur écrite en dur dans le bloc (point 1)", () => {
    const hex = BLOC.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs en dur : ${hex.join(", ")}`).toEqual([]);
    const fonctions = BLOC.match(/\b(?:rgba?|hsla?)\s*\(/g) || [];
    expect(fonctions, `couleurs composées à la main : ${fonctions.join(", ")}`).toEqual([]);
  });

  it("les surfaces et l'encre CITENT les jetons de rôle de P0", () => {
    // Les surfaces pleines viennent de `.card`, qui cite déjà `--flaeche` :
    // ce bloc-ci ne les repose pas (il ne réécrit aucune règle de la maison).
    // Ce qu'il peint LUI-MÊME cite ces six jetons, et pas une valeur de plus.
    for (const jeton of ["--flaeche-tief", "--tinte", "--linie-weich", "--grund", "--tx-muted", "--akzent-weich"]) {
      expect(BLOC.includes("var(" + jeton + ")"), `le jeton ${jeton} n'est pas cité`).toBe(true);
      expect(STYLES_SRC.includes(jeton + ":"), `le jeton ${jeton} n'est pas déclaré`).toBe(true);
    }
  });

  it("aucun `!important` neuf (point 7)", () => {
    const sansCommentaires = BLOC.replace(/\/\*[\s\S]*?\*\//g, " ");
    expect(sansCommentaires.includes("!important"), "un !important neuf est entré").toBe(false);
  });

  it("aucun accent grave dans le bloc — styles.js est un gabarit JS", () => {
    expect(BLOC.includes("`"), "un accent grave fermerait le gabarit").toBe(false);
  });

  it("aucune mise en forme posée dans le JSX — la forme vit dans la feuille", () => {
    const styles = JSX.match(/\bstyle=\{\{/g) || [];
    expect(styles, "un style en ligne est entré dans l'écran").toEqual([]);
  });
});

// ------------------------------------------------------------
describe("E2 écran ③ · le téléphone — une colonne, en-tête collant, cibles au pouce", () => {
  const SOUS_430 = (() => {
    const i = BLOC.indexOf("@media(max-width:430px)");
    expect(i, "l'écran n'a aucune règle de téléphone").toBeGreaterThan(-1);
    return BLOC.slice(i);
  })();

  it("sous 430 px, le formulaire passe à UNE colonne", () => {
    expect(SOUS_430).toMatch(/\.kge-gitter\{grid-template-columns:1fr\}/);
  });

  it("sous 430 px, la ligne d'une version se replie au lieu de pousser une barre", () => {
    expect(SOUS_430).toMatch(/\.kge-version\{grid-template-columns:1fr/);
    expect(SOUS_430).toMatch(/\.kge-spanne\{white-space:normal\}/);
  });

  it("sous 430 px, les actions prennent toute la largeur", () => {
    expect(SOUS_430).toMatch(/width:100%/);
  });

  it("l'en-tête colle, et il colle à une SURFACE (sinon le texte se superpose)", () => {
    expect(BLOC).toMatch(/\.kge-kopf\{[^}]*position:sticky/);
    expect(BLOC).toMatch(/\.kge-kopf\{[^}]*background:var\(--grund\)/);
  });

  it("chaque cible d'action atteint la hauteur du pouce (--tap)", () => {
    for (const regle of [/\.kge-aktionen>button\{min-height:var\(--tap\)\}/,
      /\.kge-zurueck\{min-height:var\(--tap\)\}/,
      /\.kge-serie-kopf\{[^}]*min-height:var\(--tap\)/]) {
      expect(BLOC, `cible sous la loi du pouce : ${regle}`).toMatch(regle);
    }
    expect(STYLES_SRC.includes("--tap:"), "le jeton --tap est déclaré").toBe(true);
  });

  it("aucune largeur figée en pixels qui pousserait un défilement horizontal", () => {
    const sansCommentaires = BLOC.replace(/\/\*[\s\S]*?\*\//g, " ");
    const figees = sansCommentaires.match(/(?<!min-|max-)width:\s*\d{3,}px/g) || [];
    expect(figees, `largeurs figées : ${figees.join(", ")}`).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("E2 écran ④ · les ancres stables, une par zone qu'une recette touche", () => {
  const ancres = [...JSX.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);

  it("chaque zone de l'écran porte son ancre, et toutes commencent par `kondition.`", () => {
    expect(ancres.length, "trop peu d'ancres pour une recette").toBeGreaterThanOrEqual(20);
    const hors = ancres.filter((a) => !a.startsWith("kondition."));
    expect(hors, `ancres hors du préfixe : ${hors.join(", ")}`).toEqual([]);
  });

  it("les ancres de la recette existent nommément", () => {
    for (const a of ["kondition.schirm", "kondition.stichtag", "kondition.mitarbeiter",
      "kondition.art", "kondition.funktion", "kondition.betrag", "kondition.gueltig-ab",
      "kondition.speichern", "kondition.serie", "kondition.verlauf", "kondition.version",
      "kondition.zuruecknehmen", "kondition.grund", "kondition.ruecknahme-los",
      "kondition.unbekannt", "kondition.leer", "kondition.probe"]) {
      expect(ancres, `ancre manquante : ${a}`).toContain(a);
    }
  });

  it("aucune ancre n'est posée deux fois sur deux zones différentes", () => {
    const compte = new Map();
    for (const a of ancres) compte.set(a, (compte.get(a) || 0) + 1);
    const doubles = [...compte].filter(([, n]) => n > 1).map(([a]) => a);
    expect(doubles, `ancres en double : ${doubles.join(", ")}`).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("E2 écran ⑤ · les cinq langues, avec leurs signes", () => {
  const textes = [...JSX.matchAll(/\btt\(\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\"/g, '"'));

  it("le balayage voit bien des phrases — sinon il rendrait vert sur rien", () => {
    expect(textes.length).toBeGreaterThan(25);
  });

  it("chaque phrase de l'écran existe dans les cinq langues", () => {
    const manquantes = [];
    for (const t of new Set(textes)) {
      for (const l of LANGUES) {
        if (!Object.prototype.hasOwnProperty.call(auto[l] || {}, t)) manquantes.push(`${l}: ${t}`);
      }
    }
    expect(manquantes, `traductions manquantes :\n${manquantes.join("\n")}`).toEqual([]);
  });

  it("les libellés des trois arts, posés dynamiquement, sont traduits aussi", () => {
    const manquantes = [];
    for (const a of KONDITION_ARTEN) {
      for (const l of LANGUES) {
        if (!Object.prototype.hasOwnProperty.call(auto[l] || {}, KONDITION_ART_LABEL[a])) {
          manquantes.push(`${l}: ${KONDITION_ART_LABEL[a]}`);
        }
      }
    }
    expect(manquantes, manquantes.join("\n")).toEqual([]);
  });

  it("chaque motif de refus de la porte est traduit — un refus allemand ne se corrige pas", () => {
    const motifs = [
      konditionFehler({}),
      konditionFehler({ mitarbeiterId: "x", art: "" }),
      konditionFehler({ mitarbeiterId: "x", art: "phantasie" }),
      konditionFehler({ mitarbeiterId: "x", art: "fest", schluessel: "" }),
      konditionFehler({ mitarbeiterId: "x", art: "grundlohn", wert: "" }),
      konditionFehler({ mitarbeiterId: "x", art: "grundlohn", wert: "viel" }),
      konditionFehler({ mitarbeiterId: "x", art: "grundlohn", wert: -1 }),
      konditionFehler({ mitarbeiterId: "x", art: "grundlohn", wert: 15 }),
      konditionFehler({ mitarbeiterId: "x", art: "grundlohn", wert: 15, gueltigAb: "2026-13-45" }),
    ];
    expect(motifs.filter(Boolean).length, "les neuf refus sont bien des refus").toBe(9);
    const manquantes = [];
    for (const m of new Set(motifs.filter(Boolean))) {
      for (const l of LANGUES) {
        if (!Object.prototype.hasOwnProperty.call(auto[l] || {}, m)) manquantes.push(`${l}: ${m}`);
      }
    }
    expect(manquantes, manquantes.join("\n")).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("E2 écran ⑥ · clause 249 et le refus qui dit pourquoi", () => {
  it("aucune saisie libre ne refuse lettre par lettre : les champs sont patients", () => {
    // Trois champs à frappe libre (fonction, montant, notiz) et le motif de
    // la reprise : tous passent par `GeduldigesFeld`.
    expect(JSX).toMatch(/import GeduldigesFeld from/);
    const patients = (JSX.match(/<GeduldigesFeld/g) || []).length;
    expect(patients, "au moins quatre champs patients").toBeGreaterThanOrEqual(4);
    // Et aucun `<input type="text">` nu qui jugerait à chaque touche.
    expect(JSX).not.toMatch(/<input\s+[^>]*type="text"/);
  });

  it("le champ de date passe par `DatumFeld` — un champ natif nu affiche tt.mm.jjjj", () => {
    expect(JSX).toMatch(/import DatumFeld from/);
    expect((JSX.match(/<DatumFeld/g) || []).length).toBeGreaterThanOrEqual(2);
  });

  it("aucun bouton ne refuse en silence : chaque `disabled` a son `title`", () => {
    const boutons = [...JSX.matchAll(/<button\b[\s\S]*?>/g)].map((m) => m[0]);
    const muets = boutons.filter((b) => b.includes("disabled") && !b.includes("title"));
    expect(muets, `boutons qui refusent sans motif : ${muets.length}`).toEqual([]);
  });

  it("le refus de droit est la MÊME phrase que celle que la porte jette", () => {
    // L'écran ne réécrit pas le refus : il appelle `konditionRechtText`.
    expect(JSX).toMatch(/konditionRechtText\(\)/);
    expect(JSX).not.toMatch(/tt\("Nur wer die Lohnsätze pflegt/);
  });
});
