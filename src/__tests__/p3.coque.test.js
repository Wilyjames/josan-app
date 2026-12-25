// ============================================================
//  P3 · LA COQUE — LE BANC, DEUX ÉTAGES.
//  29.09.2026 — clause 228 du Wortlaut, sections 4A et 4C du concept.
//
//  ÉTAGE UNITÉ : la logique pure — le repli des groupes, les compteurs, le
//  choix des quatre de la barre mobile, et le magasin de l'appareil.
//  ÉTAGE CHAÎNE : la feuille CONSTRUITE, lue par le résolveur de cascade
//  hors ligne (`_kaskade.js`, posé par P0), aux deux largeurs et dans les
//  deux thèmes. Aucune valeur de ce banc n'est recopiée d'un document :
//  chacune est mesurée sur ce que la cascade rend vraiment.
//
//  LES FIXTURES SONT INVENTÉES, ET C'EST DIT. `MENU_ESSAI` n'est pas le
//  menu de la maison : c'est un menu d'essai à trois groupes, avec des
//  identifiants qui n'existent nulle part (`zz-…`). Les faits de la file
//  sont inventés eux aussi. Aucune donnée personnelle, aucun nom réel.
//
//  CE QU'UN BANC NE PEUT PAS PROUVER ICI, ET QUI RESTE DÛ. Il ne rend
//  aucun pixel : il ne sait pas si « 100 % » tient dans `.fs-wert`, si les
//  quatre libellés de la barre mobile tiennent côte à côte sur un écran de
//  360 px, ni si la coque est belle. La preuve d'écran est due au sweep
//  premium de P4, à 375, 768 et 1280 px, clair et sombre.
// ============================================================
import { REFONTE_SIDE_CSS } from "../styles/refonte/side.js";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur, kontrast, ohneKommentare } from "./_kaskade.js";
import {
  gruppenLesen, gruppenSchreiben, gruppeVonAnsicht, istOffen, umschalten,
  sichtbareEintraege, GRUPPEN_FELD,
} from "../modules/schale/gruppen.js";
import {
  zaehlerFuerAnsicht, zaehlerFuerGruppe, zaehlerFuerMenue, ausLegacyBadges, pastille,
} from "../modules/schale/zaehler.js";
import { mobbarAnsichten, mobbarBauen, MOBBAR_PLAETZE } from "../modules/schale/mobbar.js";
import { gruppenAnker } from "../modules/schale/anker.js";
import { lokaleAnzeige, lokaleAnzeigeSchreiben } from "../lib/ui-schrift.js";
import { UI_LOKAL_KEY } from "../lib/geraete-schluessel.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Le TEXTE d'un écran, lu depuis le dépôt. Un banc qui rend le composant
 *  prouverait qu'il rend ; celui-ci prouve ce qui est ÉCRIT — une ancre qui
 *  disparaît d'un fichier disparaît d'un rendu, et l'inverse n'est pas vrai.
 *  (Vitest tourne depuis la racine du dépôt, comme les n°299 et n°301.) */
const quelle = (rel) => readFileSync(join("src", rel), "utf8");

const R = resolveur(css);

/** Le bloc de P3, délimité par ses deux ancres. Le début est pris au `/*`
 *  QUI OUVRE le commentaire d'ancre : découper au milieu d'un commentaire
 *  laisserait sa prose dans le texte « hors commentaires », et le compteur
 *  de `!important` compterait alors des phrases. Le piège a déjà été payé
 *  par le banc de P0. */
const BLOC = (() => {
  const anker = css.indexOf("== ANKER-P3-COQUE ==");
  expect(anker, "le bloc P3 doit être dans la feuille").toBeGreaterThan(0);
  const a = css.lastIndexOf("/*", anker);
  const z = css.indexOf("---- fin ANKER-P3-COQUE ----");
  expect(z).toBeGreaterThan(a);
  return css.slice(a, z);
})();

// ---- la pile d'éléments que le résolveur attend ----
const racine = (t) => ({ tag: "html", classes: [], etat: ["root"], attrs: t === "dunkel" ? { "data-theme": "dark" } : {} });
const SIDE = { tag: "aside", classes: ["side", "no-print"] };
const NAVEL = { tag: "nav", classes: ["side-nav"] };
const el = (tag, classes, etat) => ({ tag, classes, etat: etat || [] });

/** La valeur gagnante, résolue jusqu'au bout quand un jeton en cite un
 *  autre : `--st-voll-tx` vaut `var(--grund)` en sombre, et `--t-mikro`
 *  vaut `var(--fs-xxs)`. Un contraste calculé sur le texte « var(--grund) »
 *  ne serait pas un contraste, et une taille comparée à « var(--fs-xxs) »
 *  ne serait pas une taille. `R.wert` ne descend que d'un cran. */
function tief(m, prop, thema) {
  let v = R.wert(m, prop, thema);
  // Un `var(--x)` SEUL, et un `var(--x)` au milieu d'une valeur composée :
  // `outline: 2px solid var(--fokus)` n'est pas résolu par `R.wert`, qui ne
  // reconnaît que la forme seule. Une couleur laissée sous son nom de jeton
  // ne se mesure pas, et le banc croirait alors qu'il n'y a pas de couleur.
  for (let i = 0; i < 6 && v && /var\(--[\w-]+\)/.test(String(v)); i++) {
    v = String(v).replace(/var\((--[\w-]+)\)/g, (tout, nom) => {
      const j = R.jeton(nom, thema);
      return j === null || j === undefined ? tout : j;
    });
    if (!/var\(--[\w-]+\)/.test(String(v))) break;
    // Rien n'a bougé au tour précédent : le jeton n'existe pas, on s'arrête.
    if (i > 0 && v === R.wert(m, prop, thema)) break;
  }
  return v;
}
const farbe = tief;
/** Un jeton résolu jusqu'à sa valeur, même s'il en cite un autre. */
function jetonTief(nom, thema) {
  let v = R.jeton(nom, thema);
  for (let i = 0; i < 6 && v && /^var\((--[\w-]+)\)$/.test(String(v).trim()); i++) {
    v = R.jeton(/^var\((--[\w-]+)\)$/.exec(String(v).trim())[1], thema);
  }
  return v;
}

/** Les arrêts du dégradé de `.side`, LUS dans la feuille. La barre latérale
 *  est un navy dans les DEUX thèmes : tout ce qui se pose dessus se mesure
 *  contre ces valeurs-là, jamais contre `--grund` ni `--flaeche`. */
const navyStops = (() => {
  const m = R.rechnen([racine("hell"), SIDE], { breite: 1280 });
  // 24.12 : le dégradé vit dans un jeton de la barre elle-même (--rf-nacht-verlauf), l'image du Proprietaire ; il se lit là où il est écrit
  const roh = String(R.wert(m, "background") || "");
  const bg = /#[0-9a-f]{6}/i.test(roh) ? roh : (/--rf-nacht-verlauf:([^;]+);/.exec(REFONTE_SIDE_CSS) || [])[1] || "";
  // Le premier arrêt (Silbergrau, 0 %) est le coin en haut à gauche, sous la tuile blanche du logo : aucun texte ne s'y pose. Décidé sur l'image du Proprietaire.
  const alle = [...bg.matchAll(/#[0-9a-fA-F]{6}/g)].map((x) => x[0]), s = alle[0] === "#787C85" ? alle.slice(1) : alle;
  expect(s.length, "le dégradé de .side doit avoir ses arrêts").toBeGreaterThan(1);
  return fondsSousLeMenu(bg);
})();
const fondsDuBas = fondsSousLeMenu(String(R.wert(R.rechnen([racine("hell"), SIDE], { breite: 1280 }), "background")), 0.6);
/** 25.12.2026 (K7, accord de COORD) : l'image du Chef commence par un gris clair en haut à gauche, dans le coin du logo ; aucun mot du
 *  menu ne s'y pose. Un contraste se lit donc contre le fond RÉEL sous le menu : le dégradé calculé aux points où le menu écrit.
 *  Mesuré dans l'app montée (Chromium) : le premier mot du menu commence à y = 197 au bureau et 187 au téléphone. Plus la barre est haute,
 *  plus le gris descend : jusqu'à 1440 px de haut. Le logo et la croix se mesurent à part (`side-verlauf-1225`). */
function fondsSousLeMenu(bg, abHoehe = 0) {
  const w = +/linear-gradient\(\s*(\d+)deg/.exec(bg)[1] * Math.PI / 180, S = Math.sin(w), C = -Math.cos(w);
  const st = [...bg.matchAll(/(#[0-9a-fA-F]{6})\s+(\d+)%/g)].map((x) => [+x[2] / 100, [1, 3, 5].map((i) => parseInt(x[1].slice(i, i + 2), 16))]);
  const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const farbeBei = (t) => { for (let i = 1; i < st.length; i++) if (t <= st[i][0]) { const f = (t - st[i - 1][0]) / (st[i][0] - st[i - 1][0]); return hex(st[i - 1][1].map((v, j) => v + (st[i][1][j] - v) * f)); } return hex(st.at(-1)[1]); };
  const aus = new Set();
  for (const [b, h, ab] of [[280, 640, 197], [280, 900, 197], [280, 1440, 197], [320, 640, 187], [320, 844, 187], [320, 932, 187]]) for (const x of [16, b - 16]) for (let y = Math.max(ab, h * abHoehe); y <= h; y += 12)
    aus.add(farbeBei(Math.min(1, Math.max(0, ((x - b / 2) * S + (y - h / 2) * C) / (Math.abs(b * S) + Math.abs(h * C)) + 0.5))));
  return [...aus];
}

// ============================================================
//  ÉTAGE UNITÉ
// ============================================================

/** Menu d'essai — INVENTÉ. Trois groupes, sept entrées, aucun identifiant
 *  de la maison : `zz-` les marque comme tels. */
const MENU_ESSAI = [
  ["ZZ-EINS", [["zz-a", "Zett A", null], ["zz-b", "Zett B", null]]],
  ["ZZ-ZWEI", [["zz-c", "Zett C", null], ["zz-d", "Zett D", null], ["zz-e", "Zett E", null]]],
  ["ZZ-DREI", [["zz-f", "Zett F", null], ["zz-g", "Zett G", null]]],
];

/** Un faux `localStorage` qui se comporte comme un vrai, et un autre qui
 *  refuse tout — c'est la navigation privée, et l'app ne doit pas casser. */
function mitSpeicher(inhalt, jouer) {
  const avant = globalThis.localStorage;
  const carte = new Map(Object.entries(inhalt || {}));
  globalThis.localStorage = {
    getItem: (k) => (carte.has(k) ? carte.get(k) : null),
    setItem: (k, v) => carte.set(k, String(v)),
    removeItem: (k) => carte.delete(k),
  };
  try { return jouer(carte); } finally {
    if (avant === undefined) delete globalThis.localStorage; else globalThis.localStorage = avant;
  }
}
function ohneSpeicher(jouer) {
  const avant = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: () => { throw new Error("refuse"); },
    setItem: () => { throw new Error("refuse"); },
  };
  try { return jouer(); } finally {
    if (avant === undefined) delete globalThis.localStorage; else globalThis.localStorage = avant;
  }
}

describe("① le repli des groupes — l'état, et ce dont l'appareil se souvient", () => {
  it("sans rien de mémorisé, SEUL le groupe de la vue courante est ouvert", () => {
    // C'est le « 62 entrées, puis 15 » de la règle 4A.2, mesuré et non recopié.
    expect(istOffen("ZZ-ZWEI", { gespeichert: {}, nav: MENU_ESSAI, view: "zz-d" })).toBe(true);
    expect(istOffen("ZZ-EINS", { gespeichert: {}, nav: MENU_ESSAI, view: "zz-d" })).toBe(false);
    expect(istOffen("ZZ-DREI", { gespeichert: {}, nav: MENU_ESSAI, view: "zz-d" })).toBe(false);
  });

  it("le menu montre ses groupes, pas ses 62 entrées : mesuré sur le menu d'essai", () => {
    const tout = MENU_ESSAI.reduce((s, g) => s + g[1].length, 0);
    const vu = sichtbareEintraege(MENU_ESSAI, { gespeichert: {}, view: "zz-d" });
    expect(tout, "sept entrées au total").toBe(7);
    expect(vu.gruppen, "trois groupes, toujours visibles").toBe(3);
    expect(vu.offeneGruppen, "un seul déplié").toBe(1);
    expect(vu.eintraege, "seules les entrées de ce groupe se montrent").toBe(3);
    expect(vu.zeilen, "trois titres plus trois entrées").toBeLessThan(tout + 3);
  });

  it("un choix explicite l'emporte sur le défaut, dans les deux sens", () => {
    expect(istOffen("ZZ-ZWEI", { gespeichert: { "ZZ-ZWEI": false }, nav: MENU_ESSAI, view: "zz-d" })).toBe(false);
    expect(istOffen("ZZ-EINS", { gespeichert: { "ZZ-EINS": true }, nav: MENU_ESSAI, view: "zz-d" })).toBe(true);
  });

  it("ce n'est plus un accordéon : ouvrir un groupe n'en referme aucun autre", () => {
    // L'état d'avant (`openGrp`, une seule chaîne) ne pouvait tenir qu'un
    // groupe ouvert. La règle 4A.2 mémorise le repli PAR GROUPE.
    let etat = {};
    etat = umschalten("ZZ-EINS", { gespeichert: etat, nav: MENU_ESSAI, view: "zz-d" });
    etat = umschalten("ZZ-DREI", { gespeichert: etat, nav: MENU_ESSAI, view: "zz-d" });
    expect(istOffen("ZZ-EINS", { gespeichert: etat, nav: MENU_ESSAI, view: "zz-d" })).toBe(true);
    expect(istOffen("ZZ-DREI", { gespeichert: etat, nav: MENU_ESSAI, view: "zz-d" })).toBe(true);
    expect(istOffen("ZZ-ZWEI", { gespeichert: etat, nav: MENU_ESSAI, view: "zz-d" }), "celui de la vue reste ouvert").toBe(true);
  });

  it("umschalten est PURE : elle ne touche pas la carte qu'on lui donne", () => {
    const avant = { "ZZ-EINS": true };
    const apres = umschalten("ZZ-EINS", { gespeichert: avant, nav: MENU_ESSAI, view: "zz-a" });
    expect(avant, "l'état d'entrée n'a pas bougé").toEqual({ "ZZ-EINS": true });
    expect(apres["ZZ-EINS"]).toBe(false);
  });

  it("gruppeVonAnsicht rend le groupe, et `null` quand la vue n'est nulle part", () => {
    expect(gruppeVonAnsicht(MENU_ESSAI, "zz-f")).toBe("ZZ-DREI");
    expect(gruppeVonAnsicht(MENU_ESSAI, "zz-inconnu")).toBe(null);
    expect(gruppeVonAnsicht(null, "zz-a")).toBe(null);
  });

  it("l'appareil s'en souvient — et l'écriture ne touche à rien d'autre", () => {
    mitSpeicher({ [UI_LOKAL_KEY]: JSON.stringify({ theme: "dunkel", schrift: "elegant" }) }, (carte) => {
      expect(gruppenSchreiben({ "ZZ-EINS": false, "ZZ-DREI": true })).toBe(true);
      expect(gruppenLesen()).toEqual({ "ZZ-EINS": false, "ZZ-DREI": true });
      const o = JSON.parse(carte.get(UI_LOKAL_KEY));
      expect(o.theme, "le thème de l'appareil n'a pas été emporté").toBe("dunkel");
      expect(o.schrift, "ni sa police").toBe("elegant");
      expect(o[GRUPPEN_FELD]).toEqual({ "ZZ-EINS": false, "ZZ-DREI": true });
    });
  });

  it("TÉMOIN POSITIF · un navigateur qui refuse ne casse rien, et ne ment pas", () => {
    ohneSpeicher(() => {
      expect(gruppenLesen(), "pas de mémoire : pas de choix, donc {}").toEqual({});
      expect(gruppenSchreiben({ "ZZ-EINS": false }), "et l'écriture le DIT").toBe(false);
    });
    // Et le défaut continue de marcher sans mémoire : le menu reste utilisable.
    expect(istOffen("ZZ-EINS", { gespeichert: {}, nav: MENU_ESSAI, view: "zz-a" })).toBe(true);
  });

  it("une valeur douteuse dans la clé ne devient pas un choix", () => {
    for (const roh of ['{"gruppen":"oui"}', '{"gruppen":[1,2]}', '{"gruppen":{"ZZ-EINS":"ja"}}', "pas du json"]) {
      mitSpeicher({ [UI_LOKAL_KEY]: roh }, () => {
        expect(gruppenLesen(), roh).toEqual({});
      });
    }
  });
});

describe("② `lokaleAnzeigeSchreiben` n'efface plus ce qui ne lui appartient pas", () => {
  it("le repli survit à un changement de thème", () => {
    // LE DÉFAUT, REPRODUIT : avant le 29.09, cette fonction écrivait un objet
    // NEUF par-dessus la clé entière. Le premier clic sur ☀️ emportait le
    // repli des groupes, en silence.
    mitSpeicher({}, (carte) => {
      gruppenSchreiben({ "ZZ-EINS": false });
      lokaleAnzeigeSchreiben({ theme: "dunkel", lang: "fr", fsProzent: 125, schrift: "standard", fs: "normal" });
      expect(gruppenLesen(), "le repli est toujours là").toEqual({ "ZZ-EINS": false });
      const o = JSON.parse(carte.get(UI_LOKAL_KEY));
      expect(o.theme, "et le thème aussi").toBe("dunkel");
    });
  });

  it("un champ ABSENT de l'appel est toujours retiré : le retour au standard marche", () => {
    mitSpeicher({}, () => {
      lokaleAnzeigeSchreiben({ theme: "dunkel", schrift: "elegant" });
      expect(lokaleAnzeige().schrift).toBe("elegant");
      lokaleAnzeigeSchreiben({ theme: "dunkel" });
      expect(lokaleAnzeige().schrift, "sans police dans l'appel, la police part").toBe(undefined);
      expect(lokaleAnzeige().theme, "le thème reste").toBe("dunkel");
    });
  });

  it("TÉMOIN POSITIF · la lecture ne remonte QUE les cinq champs d'affichage", () => {
    mitSpeicher({ [UI_LOKAL_KEY]: JSON.stringify({ theme: "hell", gruppen: { "ZZ-EINS": false } }) }, () => {
      expect(lokaleAnzeige()).toEqual({ theme: "hell" });
      expect(lokaleAnzeige().gruppen, "le repli n'entre pas dans l'objet `ui`").toBe(undefined);
    });
  });
});

describe("③ les compteurs — un seul chiffre, une seule source, et `null` n'est pas `[]`", () => {
  /** File d'essai — INVENTÉE. Le fait `zz-f1` attend une décision dans DEUX
   *  écrans du même groupe : c'est exactement le cas qu'une somme compterait
   *  deux fois. */
  const FILE_ESSAI = [
    { id: "zz-f1", ansicht: "zz-c" },
    { id: "zz-f1", ansicht: "zz-d" },
    { id: "zz-f2", ansicht: "zz-c" },
    { id: "zz-f3", ansicht: "zz-a" },
  ];

  it("une file qu'on n'a pas pu lire rend `null`, jamais zéro", () => {
    for (const rien of [null, undefined, "refusé", 42]) {
      const c = zaehlerFuerAnsicht(rien, "zz-a");
      expect(c.wert, String(rien)).toBe(null);
      expect(c.grund, "et elle dit pourquoi").toBeTruthy();
    }
    // Une file VIDE, elle, est un vrai zéro : la lecture a eu lieu.
    expect(zaehlerFuerAnsicht([], "zz-a")).toEqual({ wert: 0, grund: null });
  });

  it("le compteur d'un groupe n'est PAS la somme de ses entrées", () => {
    const c = zaehlerFuerAnsicht(FILE_ESSAI, "zz-c");
    const d = zaehlerFuerAnsicht(FILE_ESSAI, "zz-d");
    expect(c.wert, "deux faits sur zz-c").toBe(2);
    expect(d.wert, "un fait sur zz-d").toBe(1);
    const grp = zaehlerFuerGruppe(FILE_ESSAI, MENU_ESSAI[1][1]);
    expect(c.wert + d.wert, "la somme dirait trois").toBe(3);
    expect(grp.wert, "le groupe en compte DEUX : zz-f1 est un seul fait").toBe(2);
  });

  it("zaehlerFuerMenue donne la même chose, en une seule passe", () => {
    const { ansichten, gruppen } = zaehlerFuerMenue(FILE_ESSAI, MENU_ESSAI);
    expect(ansichten["zz-c"].wert).toBe(2);
    expect(ansichten["zz-d"].wert).toBe(1);
    expect(ansichten["zz-e"].wert, "aucun fait : un vrai zéro").toBe(0);
    expect(gruppen["ZZ-ZWEI"].wert).toBe(2);
    expect(gruppen["ZZ-EINS"].wert).toBe(1);
    expect(gruppen["ZZ-DREI"].wert).toBe(0);
  });

  it("une file illisible rend TOUT le menu inconnu, entrées et groupes", () => {
    const { ansichten, gruppen } = zaehlerFuerMenue(null, MENU_ESSAI);
    for (const k of Object.keys(ansichten)) expect(ansichten[k].wert, k).toBe(null);
    for (const k of Object.keys(gruppen)) expect(gruppen[k].wert, k).toBe(null);
  });

  it("un fait sans identité est compté, et il n'en écrase aucun autre", () => {
    const f = [{ ansicht: "zz-a" }, { ansicht: "zz-a" }, { id: "zz-x", ansicht: "zz-a" }];
    expect(zaehlerFuerAnsicht(f, "zz-a").wert, "trois faits distincts").toBe(3);
  });

  it("la pastille : zéro se tait, l'inconnu se dit, au-delà de 99 rien ne se perd", () => {
    expect(pastille({ wert: 0, grund: null })).toMatchObject({ zeigen: false, unbekannt: false });
    expect(pastille({ wert: 7, grund: null })).toMatchObject({ zeigen: true, text: "7", titel: "7" });
    const inc = pastille({ wert: null, grund: "nicht gemessen" });
    expect(inc.zeigen, "un inconnu ne se peint pas en chiffre").toBe(false);
    expect(inc.unbekannt).toBe(true);
    expect(inc.titel, "et son motif se dit").toBe("nicht gemessen");
    const gros = pastille({ wert: 1234, grund: null });
    expect(gros.text, "la pilule ne s'allonge pas").toBe("99+");
    expect(gros.titel, "et le chiffre exact reste lisible").toBe("1234");
  });

  it("l'adaptateur porte les sept chiffres d'aujourd'hui, sans en inventer un huitième", () => {
    const file = ausLegacyBadges({ antr: 3, msgs: 0, ln: 2, unbest: undefined, fuel: -1 });
    expect(zaehlerFuerAnsicht(file, "antr").wert).toBe(3);
    expect(zaehlerFuerAnsicht(file, "ln").wert).toBe(2);
    expect(zaehlerFuerAnsicht(file, "msgs").wert, "zéro reste zéro").toBe(0);
    expect(zaehlerFuerAnsicht(file, "unbest").wert, "un `undefined` ne devient pas zéro ni un").toBe(0);
    expect(file.some((f) => f.ansicht === "fuel"), "un nombre négatif n'entre pas").toBe(false);
    expect(ausLegacyBadges(null), "rien à adapter : la file est inconnue").toBe(null);
  });
});

describe("④ la barre mobile — quatre entrées, plus « Mehr »", () => {
  it("quatre au plus, jamais davantage, et sans doublon", () => {
    const { ansichten } = mobbarAnsichten("einsatzleiter", MENU_ESSAI);
    expect(ansichten.length).toBeLessThanOrEqual(MOBBAR_PLAETZE);
    expect(new Set(ansichten).size, "aucun doublon").toBe(ansichten.length);
  });

  it("elle ne prend QUE ce que le menu filtré contient : aucun clic mort", () => {
    // `MENU_ESSAI` ne contient aucune vue de la maison : la barre d'un vrai
    // profil ne peut donc en sortir que des `zz-…`. C'est le garde contre une
    // entrée à laquelle le profil n'aurait pas droit.
    const { ansichten } = mobbarAnsichten("lohn", MENU_ESSAI);
    for (const id of ansichten) expect(id.startsWith("zz-"), id).toBe(true);
  });

  it("un profil inconnu garde une barre : l'ordre du menu qu'il a sous les yeux", () => {
    const { ansichten, quelle } = mobbarAnsichten("zz-pas-un-profil", MENU_ESSAI);
    expect(ansichten.length, "une barre vide serait un écran de moins, sans rien pour le dire").toBe(4);
    expect(quelle).toBe("menue-des-profils");
  });

  it("elle ne bouge pas sous le pouce quand un compteur change", () => {
    const sansFile = mobbarBauen({ drole: "einsatzleiter", nav: MENU_ESSAI, file: [], view: "zz-a" });
    const avecFile = mobbarBauen({
      drole: "einsatzleiter", nav: MENU_ESSAI, view: "zz-a",
      file: [{ id: "zz-f9", ansicht: "zz-g" }, { id: "zz-f8", ansicht: "zz-b" }],
    });
    expect(avecFile.eintraege.map((e) => e.id), "les mêmes quatre, dans le même ordre")
      .toEqual(sansFile.eintraege.map((e) => e.id));
  });

  it("« Mehr » porte ce qui attend AILLEURS, et rien de ce que les quatre montrent", () => {
    const bar = mobbarBauen({
      drole: "zz-pas-un-profil", nav: MENU_ESSAI, view: "zz-a",
      file: [
        { id: "zz-f1", ansicht: "zz-a" },   // dans les quatre
        { id: "zz-f2", ansicht: "zz-g" },   // ailleurs
        { id: "zz-f3", ansicht: "zz-g" },   // ailleurs
      ],
    });
    const montres = new Set(bar.eintraege.map((e) => e.id));
    expect(montres.has("zz-a")).toBe(true);
    expect(montres.has("zz-g"), "zz-g est le cinquième : il n'est pas dans la barre").toBe(false);
    expect(bar.mehr.zaehler.wert, "les deux faits de zz-g, pas celui de zz-a").toBe(2);
    expect(bar.mehr.pastille.text).toBe("2");
  });

  it("file illisible : aucune pastille ne se dessine, et chacune dit pourquoi", () => {
    const bar = mobbarBauen({ drole: "einsatzleiter", nav: MENU_ESSAI, file: null, view: "zz-a" });
    for (const e of bar.eintraege) {
      expect(e.pastille.zeigen, e.id).toBe(false);
      expect(e.pastille.unbekannt, e.id).toBe(true);
      expect(e.pastille.titel, e.id).toBeTruthy();
    }
    expect(bar.mehr.pastille.unbekannt).toBe(true);
  });

  it("le motif des quatre est DIT : ce n'est pas une mesure d'usage", () => {
    const bar = mobbarBauen({ drole: "einsatzleiter", nav: MENU_ESSAI, file: [], view: "zz-a" });
    expect(bar.quelle, "la source est nommée").toBeTruthy();
    expect(bar.erklaerung, "et expliquée").toMatch(/Menü/);
  });

  it("le libellé vient du menu, il n'est pas recopié", () => {
    const bar = mobbarBauen({ drole: "zz-pas-un-profil", nav: MENU_ESSAI, file: [], view: "zz-a" });
    expect(bar.eintraege[0].label).toBe("Zett A");
  });
});

// ============================================================
//  ÉTAGE CHAÎNE — LA FEUILLE CONSTRUITE, MESURÉE
// ============================================================

describe("⑤ le repli, tel que la cascade le rend", () => {
  const items = (cls, breite) => R.rechnen(
    [racine("hell"), SIDE, NAVEL, el("div", cls), el("div", ["side-grp-items"])], { breite },
  );

  // ============================================================
  //  30.09.2026 · P5 (intégration finale) — CES TROIS CAS CHANGENT DE CLASSE,
  //  PAS D'EXIGENCE.
  //
  //  Ils mesuraient le repli sur `:not(.gopen)`, parce que ce lot proposait
  //  un rendu (`SeitenGruppe`) où `offen` vient d'un repli MÉMORISÉ. Ce
  //  rendu n'a pas été retenu : l'intégration des menus 4A garde `openGrp`,
  //  qui n'ouvre QU'UN groupe à la fois, et pose le repli voulu sur `.zu`.
  //  Les deux ensemble faisaient du menu de bureau un accordéon — un seul
  //  groupe visible à la fois, là où la maison les montre tous depuis
  //  toujours. Le menu est sacré (n°60) : la règle de ce lot est retirée de
  //  la feuille, et ces cas mesurent la classe que l'application pose
  //  vraiment. L'exigence, elle, ne bouge pas d'un mot : un groupe FERMÉ est
  //  replié aux deux largeurs, un groupe OUVERT n'est jamais tronqué.
  // ============================================================
  it("un groupe FERMÉ est replié, à 375 comme à 1280 px", () => {
    for (const breite of [375, 1280]) {
      const m = items(["side-grp", "zu"], breite);
      expect(R.px(m, "max-height"), `fermé à ${breite}`).toBe(0);
      expect(R.wert(m, "overflow-y"), `fermé à ${breite}`).toBe("hidden");
    }
  });

  it("un groupe OUVERT n'est jamais tronqué — le banc n°67 l'exige", () => {
    for (const breite of [375, 1280]) {
      for (const cls of [["side-grp"], ["side-grp", "gopen"]]) {
        const m = items(cls, breite);
        expect(R.wert(m, "max-height"), `ouvert à ${breite} · ${cls.join(".")}`).toBe("none");
        expect(R.wert(m, "overflow-y"), `ouvert à ${breite} · ${cls.join(".")}`).toBe("visible");
      }
    }
  });

  it("TÉMOIN POSITIF · la règle d'état ouvert tient, et celle de ce lot est bien partie", () => {
    expect(css, "la règle d'état ouvert est toujours là (banc n°67, cas ⑤)")
      .toMatch(/\.side-grp:not\(\.mvs-grp\) \.side-grp-items\{max-height:none;overflow:visible\}/);
    expect(css, "l'état fermé est écrit par le bloc du menu, sur la classe `.zu`")
      .toContain(".side-grp:not(.mvs-grp).zu .side-grp-items{max-height:0;overflow:hidden}");
    // …et la règle retirée ne revient pas par la bande : si elle reparaît,
    // le menu de bureau redevient un accordéon sans que personne l'ait dit.
    expect(ohneKommentare(css),
      "la règle `:not(.gopen)` de ce lot est retirée — voir le commentaire de son bloc")
      .not.toContain(".side-grp:not(.gopen):not(.mvs-grp) .side-grp-items{");
  });

  it("le titre d'un groupe se clique, se vise, et se lit", () => {
    for (const breite of [375, 1280]) {
      const m = R.rechnen([racine("hell"), SIDE, NAVEL, el("div", ["side-grp"]), el("button", ["side-grp-h"])], { breite });
      expect(R.wert(m, "cursor"), `curseur à ${breite}`).toBe("pointer");
      expect(R.px(m, "min-height"), `cible au pouce à ${breite}`).toBe(44);
      expect(Number(R.wert(m, "opacity")), `opacité à ${breite}`).toBe(1);
      // 9 px (`--fs-3xs`) était SOUS la plus petite des six tailles. Le titre
      // porte désormais la micro, et l'égalité est mesurée, pas recopiée.
      const taille = tief(m, "font-size");
      expect(taille, `taille à ${breite}`).toBe(jetonTief("--t-mikro"));
      expect(taille, `taille à ${breite} · ce n'est plus le 9 px hors échelle`)
        .not.toBe(jetonTief("--fs-3xs"));
    }
  });

  it("le chevron se voit — il était caché, avec un `!important` sur téléphone", () => {
    for (const breite of [375, 1280]) {
      const m = R.rechnen(
        [racine("hell"), SIDE, NAVEL, el("div", ["side-grp"]), el("button", ["side-grp-h"]), el("i", ["grp-caret"])],
        { breite },
      );
      expect(R.wert(m, "display"), `chevron à ${breite}`).toBe("inline-block");
    }
    expect(css, "la règle qui le cachait à coups de !important est partie")
      .not.toMatch(/\.side-nav \.side-grp:not\(\.mvs-grp\) \.grp-caret\{display:none!important\}/);
  });

  it("le chevron TOURNE quand le groupe s'ouvre : l'état se lit sans le déduire", () => {
    const ferme = R.rechnen(
      [racine("hell"), SIDE, NAVEL, el("div", ["side-grp"]), el("button", ["side-grp-h"]), el("i", ["grp-caret"])], { breite: 1280 },
    );
    const ouvert = R.rechnen(
      [racine("hell"), SIDE, NAVEL, el("div", ["side-grp", "gopen"]), el("button", ["side-grp-h"]), el("i", ["grp-caret"])], { breite: 1280 },
    );
    expect(R.wert(ferme, "transform")).toBe("rotate(90deg)");
    expect(R.wert(ouvert, "transform")).toBe("rotate(-90deg)");
  });
});

describe("⑥ le focus clavier : ce qui existait, et ce que P3 corrige", () => {
  // MESURÉ AVANT D'ÉCRIRE, ET DIT TEL QUEL : contrairement à ce que P3 avait
  // d'abord supposé, l'anneau de focus NE MANQUAIT PAS sur la coque. La
  // feuille porte une règle universelle `:focus-visible` et une règle nommée
  // pour les surfaces de navigation. Ce banc ne prouve donc pas que P3 les a
  // ajoutées — il prouve qu'elles sont là, qu'elles valent le jeton, et que
  // les deux qui sortaient de leur boîte rentrent désormais dedans.
  const anneau = (pile, breite) => {
    const m = R.rechnen(pile, { breite: breite || 1280 });
    return { outline: R.wert(m, "outline"), offset: R.px(m, "outline-offset"), durch: R.durch(m, "outline") };
  };

  it("chaque surface de navigation porte un anneau, quelle qu'en soit la règle", () => {
    const cas = [
      ["entrée de menu", [racine("hell"), SIDE, NAVEL, el("button", [], ["focus-visible"])]],
      ["titre de groupe", [racine("hell"), SIDE, NAVEL, el("div", ["side-grp"]), el("button", ["side-grp-h"], ["focus-visible"])]],
      ["bouton de la barre mobile", [racine("hell"), el("nav", ["mobbar"]), el("button", [], ["focus-visible"])]],
      ["outil de la barre du haut", [racine("hell"), el("header", ["mainbar"]), el("button", ["mbt"], ["focus-visible"])]],
      ["le burger", [racine("hell"), el("header", ["mainbar"]), el("button", ["burger"], ["focus-visible"])]],
      ["Abmelden du pied", [racine("hell"), SIDE, el("div", ["side-foot"]), el("button", ["side-out"], ["focus-visible"])]],
      ["filtre de la recherche", [racine("hell"), el("div", ["fsearch"]), el("button", ["fsearch-fbtn"], ["focus-visible"])]],
    ];
    for (const [nom, pile] of cas) {
      const a = anneau(pile);
      expect(a.outline, nom).toMatch(/^2px solid /);
      expect(a.outline, `${nom} · jamais retiré sans remplacement`).not.toMatch(/none/);
    }
  });

  it("l'anneau de la BARRE se lit sur le navy, dans les deux thèmes", () => {
    // MESURÉ, ET C'EST UNE LEÇON : la barre latérale est un navy dans les
    // DEUX thèmes. Son anneau ne peut donc pas suivre `--fokus`, qui vaut
    // l'or de la MARQUE en thème clair (#B0893C) parce qu'il est fait pour
    // une surface claire — sur le navy il tombe sous 3:1. La règle nommée de
    // la maison l'avait compris et écrit l'or clair pour les deux thèmes.
    // Ce banc le mesure au lieu de le supposer.
    for (const thema of ["hell", "dunkel"]) {
      for (const [nom, pile] of [
        ["entrée de menu", [racine(thema), SIDE, NAVEL, el("button", [], ["focus-visible"])]],
        ["titre de groupe", [racine(thema), SIDE, NAVEL, el("div", ["side-grp"]), el("button", ["side-grp-h"], ["focus-visible"])]],
      ]) {
        const m = R.rechnen(pile, { breite: 1280 });
        const brut = String(tief(m, "outline-color", thema) || tief(m, "outline", thema));
        const teinte = brut.match(/#[0-9a-fA-F]{6}/);
        expect(teinte, `${nom} · ${thema}`).toBeTruthy();
        for (const s of navyStops) {
          expect(kontrast(teinte[0], s), `${nom} · ${thema} · sur ${s}`).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it("MESURE · pourquoi l'or de la marque ne peut pas porter le titre du groupe", () => {
    // Les chiffres, et rien d'autre. L'or de la marque (`--fokus` / `--akzent`
    // en thème clair) rend 5,56 / 4,60 / 3,91 sur les trois arrêts du navy.
    // Il tient donc le seuil de 3 d'un anneau, mais PAS le 4,5 d'un texte sur
    // l'arrêt le plus clair — et c'est là qu'était le titre de groupe, avec
    // en plus 62 % d'opacité, qui le faisait tomber bien plus bas encore.
    // L'or clair de la coque rend 9,70 / 8,03 / 6,82 aux mêmes endroits.
    const marque = String(R.jeton("--fokus", "hell"));
    const coque = String(R.jeton("--coque-fokus", "hell"));
    const pireMarque = Math.min(...navyStops.map((s) => kontrast(marque, s)));
    const pireCoque = Math.min(...navyStops.map((s) => kontrast(coque, s)));
    expect(pireMarque, `${marque} ne tient pas 4,5 partout sur le navy`).toBeLessThan(4.5);
    // 25.12.2026 (K7) : relu dans l'app montée, les titres de groupe sont cachés (display:none) ; un seul se voit, « Mitarbeiter-Ansicht », tout
    // en bas. L'or clair y tient 4,5. En haut d'une barre de 1440 px il rend 3,85 : assez pour l'anneau du clavier (3), qui passe partout.
    expect(pireCoque, `${coque} tient l'anneau partout`).toBeGreaterThanOrEqual(3);
    expect(Math.min(...fondsDuBas.map((s) => kontrast(coque, s))), `${coque} tient le texte en bas`).toBeGreaterThanOrEqual(4.5);
    const encre = /--rf-nacht-text:(#[0-9a-fA-F]{6})/.exec(readFileSync(join(process.cwd(), "src/styles/refonte/side.js"), "utf8"))[1];
    expect(ohneKommentare(css), "l'entrée s'écrit dans cette encre").toMatch(/\.side \.side-nav \.side-grp-items>button\{[^}]*[;{]color:var\(--rf-nacht-text\)/);
    expect(Math.min(...navyStops.map((s) => kontrast(encre, s))), `${encre}, l'entrée du menu`).toBeGreaterThanOrEqual(4.5);
    expect(pireCoque, "et il est franchement meilleur").toBeGreaterThan(pireMarque);
  });

  it("les deux anneaux que leur boîte rognait sont posés À L'INTÉRIEUR", () => {
    // Un anneau à +2px autour d'un bouton pleine largeur sort du tiroir qui
    // défile, et hors d'une barre haute d'un pouce. Ces deux-là rentrent.
    for (const [nom, pile, jeton] of [
      ["titre de groupe", [racine("hell"), SIDE, NAVEL, el("div", ["side-grp"]), el("button", ["side-grp-h"], ["focus-visible"])], "--coque-fokus"],
      ["bouton de la barre mobile", [racine("hell"), el("nav", ["mobbar"]), el("button", [], ["focus-visible"])], "--fokus"],
    ]) {
      const a = anneau(pile);
      expect(a.offset, nom).toBe(-2);
      expect(a.outline, nom).toBe(`2px solid var(${jeton})`);
    }
  });

  it("la barre mobile, elle, est sur la surface de la PAGE : son anneau suit `--fokus`", () => {
    // Elle ne vit pas sur le navy : elle est posée sur --flaeche, qui bascule
    // avec le thème. Les deux anneaux sont donc différents à dessein, et le
    // banc dit lequel va où.
    for (const thema of ["hell", "dunkel"]) {
      const m = R.rechnen([racine(thema), el("nav", ["mobbar"]), el("button", [], ["focus-visible"])], { breite: 375 });
      const teinte = String(tief(m, "outline", thema)).match(/#[0-9a-fA-F]{6}/);
      expect(teinte, `mobbar · ${thema}`).toBeTruthy();
      expect(teinte[0].toUpperCase(), `mobbar · ${thema}`).toBe(String(R.jeton("--fokus", thema)).toUpperCase());
      const surface = farbe(R.rechnen([racine(thema), el("nav", ["mobbar"])], { breite: 375 }), "background", thema);
      expect(kontrast(teinte[0], surface), `mobbar · ${thema} · sur sa surface`).toBeGreaterThanOrEqual(3);
    }
  });

  it("TÉMOIN POSITIF · la règle universelle est bien ce qui couvre le reste", () => {
    // Un élément qu'aucune règle nommée ne vise reçoit quand même l'anneau :
    // c'est la règle universelle, et c'est elle qui rend inutile d'en
    // réécrire une par bouton.
    const a = anneau([racine("hell"), el("div", ["zz-rien-du-tout"], ["focus-visible"])]);
    expect(a.outline, "la feuille porte bien un anneau universel").toMatch(/^2px solid /);
    expect(a.durch, "et c'est lui qui gagne ici").toBe(":focus-visible");
  });
});

describe("⑦ les compteurs, sur les jetons, dans les deux thèmes", () => {
  const cas = (thema, breite) => [
    [".badge du menu", [racine(thema), SIDE, NAVEL, el("i", ["badge"])]],
    [".grp-alert du groupe", [racine(thema), SIDE, NAVEL, el("button", ["side-grp-h"]), el("i", ["grp-alert"])]],
    [".mobbar-n de la barre", [racine(thema), el("nav", ["mobbar"]), el("button", []), el("i", ["mobbar-n"])]],
  ].map(([nom, pile]) => [nom, R.rechnen(pile, { breite })]);

  it("chaque compteur peint un statut en aplat, et tient 4,5 dans les deux thèmes", () => {
    for (const [thema, breite] of [["hell", 1280], ["dunkel", 375]]) {
      for (const [nom, m] of cas(thema, breite)) {
        const bg = farbe(m, "background", thema) || farbe(m, "background-color", thema);
        const fg = farbe(m, "color", thema);
        expect(bg, `${nom} · ${thema} · fond`).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(fg, `${nom} · ${thema} · encre`).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(kontrast(fg, bg), `${nom} · ${thema}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("le fond du compteur est bien le jeton de statut, et il S'INVERSE avec le thème", () => {
    const clair = R.rechnen([racine("hell"), SIDE, NAVEL, el("i", ["badge"])], { breite: 1280 });
    const sombre = R.rechnen([racine("dunkel"), SIDE, NAVEL, el("i", ["badge"])], { breite: 1280 });
    expect(farbe(clair, "background", "hell")).toBe(R.jeton("--st-gefahr", "hell"));
    expect(farbe(sombre, "background", "dunkel")).toBe(R.jeton("--st-gefahr", "dunkel"));
    expect(farbe(clair, "background", "hell"), "un rouge en dur ne bougeait pas")
      .not.toBe(farbe(sombre, "background", "dunkel"));
  });

  it("un chiffre se lit en chiffres tabulaires : il ne fait pas bouger sa ligne", () => {
    for (const pile of [
      [racine("hell"), SIDE, NAVEL, el("i", ["badge"])],
      [racine("hell"), el("nav", ["mobbar"]), el("button", []), el("i", ["mobbar-n"])],
    ]) {
      const m = R.rechnen(pile, { breite: 1280 });
      expect(R.wert(m, "font-variant-numeric")).toBe("tabular-nums");
    }
  });

  it("aucun dégradé décoratif n'est resté sur le compteur de groupe", () => {
    const m = R.rechnen([racine("hell"), SIDE, NAVEL, el("button", ["side-grp-h"]), el("i", ["grp-alert"])], { breite: 1280 });
    expect(String(farbe(m, "background", "hell"))).not.toMatch(/gradient/);
  });
});

describe("⑧ les jetons de la coque tiennent sur le navy de la barre", () => {
  // La barre latérale est un navy dans les DEUX thèmes : ses encres ne
  // peuvent pas citer --tinte, qui vaut une encre sombre en thème clair.
  const stops = navyStops;

  it("les trois encres de la coque se lisent sur le fond où elles écrivent", () => {
    // 25.12.2026 : --coque-tinte-2 (« Nach Nutzung ordnen ») et --coque-titel (la valeur du pied) n'écrivent qu'en bas de la barre.
    for (const [j, fonds] of [["--coque-tinte", stops], ["--coque-tinte-2", fondsDuBas], ["--coque-titel", fondsDuBas]]) {
      const v = R.jeton(j, "hell");
      expect(v, j).toMatch(/^#[0-9a-fA-F]{6}$/);
      for (const s of fonds) {
        expect(kontrast(v, s), `${j} sur ${s}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("les jetons de la coque ne bougent PAS avec le thème : la barre est navy des deux côtés", () => {
    for (const j of ["--coque-tinte", "--coque-tinte-2", "--coque-titel", "--coque-fokus"]) {
      expect(R.jeton(j, "dunkel"), `${j} ne doit pas basculer`).toBe(R.jeton(j, "hell"));
    }
  });

  it("TÉMOIN POSITIF · le calcul de contraste sait encore dire non", () => {
    // L'or de la MARQUE sur le navy le plus clair : c'est justement ce que
    // le titre de groupe faisait, avec en plus 62 % d'opacité.
    expect(kontrast("#B0893C", "#233350"), "cet or-là ne passerait pas").toBeLessThan(4.5);
  });
});

describe("⑨ la barre mobile et la place qu'elle prend", () => {
  it("elle n'existe qu'au téléphone, et elle est collée en bas sur la zone sûre", () => {
    const tel = R.rechnen([racine("hell"), el("nav", ["mobbar"])], { breite: 375 });
    expect(R.wert(tel, "display")).toBe("flex");
    expect(R.wert(tel, "position")).toBe("fixed");
    expect(String(R.wert(tel, "padding-bottom"))).toMatch(/safe-area-inset-bottom/);
    const bureau = R.rechnen([racine("hell"), el("nav", ["mobbar"])], { breite: 1280 });
    expect(R.wert(bureau, "display"), "au bureau, la barre latérale suffit").toBe("none");
  });

  it("chaque entrée est une cible au pouce, et la barre respire autour d'elles", () => {
    const b = R.rechnen([racine("hell"), el("nav", ["mobbar"]), el("button", [])], { breite: 375 });
    expect(R.px(b, "min-height"), "la cible du bouton reste mesurable en pixels").toBe(44);
    const bar = R.rechnen([racine("hell"), el("nav", ["mobbar"])], { breite: 375 });
    expect(String(R.wert(bar, "min-height")), "la hauteur de la barre est nommée").toContain("--tap");
  });

  it("le contenu lui fait place : la dernière ligne ne vit pas SOUS la barre", () => {
    // 29.10.2026, EXT-24 (643bf9475, propriétaire « pas de tampon ») : la place
    // n'est plus portée deux fois. `.content` descend à 0 ; le seul porteur est
    // `.mobbar-platz`, qui vaut la barre plus la zone sûre du bas.
    const m = R.rechnen([racine("hell"), el("main", ["main"]), el("div", ["content"])], { breite: 375 });
    expect(String(R.wert(m, "padding-bottom")), "le contenu ne double pas la réserve").toBe("0");
    const pl = R.rechnen([racine("hell"), el("div", ["shell"]), el("div", ["mobbar-platz"])], { breite: 375 });
    const p = String(R.wert(pl, "height"));
    expect(p, "la place vaut la barre").toContain("64px");
    expect(p, "et la zone sûre du bas y est").toContain("--sicher-unten");
  });

  it("les classes que le composant écrit sont toutes déclarées dans la feuille", () => {
    // Une classe citée par un écran et déclarée nulle part n'obtient rien,
    // sans erreur et sans trace (DESIGN-PREMIUM section 9).
    for (const cls of ["mobbar", "mobbar-ic", "mobbar-n", "mobbar-mehr",
      "schirm-kopf", "schirm-titel", "schirm-sub", "schirm-akt", "schirm-lese",
      "schirm-n", "schirm-n-unbekannt"]) {
      expect(css, `.${cls} n'est déclarée nulle part`).toMatch(new RegExp(`\\.${cls}[\\s,.:{>]`));
    }
  });

  it("TÉMOIN POSITIF · le détecteur de classe absente sait dire non", () => {
    expect(css).not.toMatch(/\.zz-classe-qui-n-existe-pas[\s,.:{>]/);
  });
});

describe("⑩ l'en-tête d'écran, et ce qu'il tait", () => {
  it("il colle en haut, et il passe en colonne au téléphone", () => {
    const tel = R.rechnen([racine("hell"), el("header", ["schirm-kopf"])], { breite: 375 });
    const bur = R.rechnen([racine("hell"), el("header", ["schirm-kopf"])], { breite: 1280 });
    expect(R.wert(tel, "position")).toBe("sticky");
    expect(R.wert(tel, "flex-direction"), "une colonne sous 430 px").toBe("column");
    expect(R.wert(bur, "position")).toBe("sticky");
    expect(R.wert(bur, "flex-direction"), "une rangée sur ordinateur").toBe(null);
  });

  it("le sous-titre garde la largeur de lecture", () => {
    const m = R.rechnen([racine("hell"), el("header", ["schirm-kopf"]), el("p", ["schirm-sub"])], { breite: 1280 });
    expect(R.wert(m, "max-width")).toBe(R.jeton("--lese"));
  });

  it("un compteur INCONNU ne se peint pas comme un statut : il se dit", () => {
    const inc = R.rechnen(
      [racine("hell"), el("header", ["schirm-kopf"]), el("h2", []), el("i", ["schirm-n", "schirm-n-unbekannt"])], { breite: 1280 },
    );
    const bg = farbe(inc, "background", "hell");
    expect(bg, "un inconnu ne porte pas le rouge d'une décision en retard")
      .not.toBe(R.jeton("--st-gefahr", "hell"));
    expect(kontrast(farbe(inc, "color", "hell"), bg), "et il se lit").toBeGreaterThanOrEqual(4.5);
  });
});

describe("⑪ ce que la charte interdit, et que ce bloc respecte", () => {
  it("aucun `!important` neuf : le plafond de 105 ne monte pas", () => {
    expect((ohneKommentare(css).match(/!important/g) || []).length).toBeLessThanOrEqual(105);
    expect((ohneKommentare(BLOC).match(/!important/g) || []).length, "et le bloc P3 n'en pose aucun").toBe(0);
  });

  it("aucune couleur en dur dans le bloc P3, hors des déclarations de jetons", () => {
    const fautes = [];
    for (const zeile of ohneKommentare(BLOC).split(/\r?\n/)) {
      if (/^\s*--[\w-]+\s*:/.test(zeile)) continue;
      if (/#[0-9a-fA-F]{3,8}\b/.test(zeile) || /\brgba?\(/.test(zeile)) fautes.push(zeile.trim().slice(0, 90));
    }
    expect(fautes, "une couleur d'une règle doit venir d'un jeton").toEqual([]);
  });

  it("TÉMOIN POSITIF · les deux détecteurs savent dire non", () => {
    const essai = "/* un !important dans une phrase */\n.zz{color:#123456!important}";
    expect((ohneKommentare(essai).match(/!important/g) || []).length).toBe(1);
    expect(ohneKommentare(essai).split(/\r?\n/).filter(
      (z) => !/^\s*--[\w-]+\s*:/.test(z) && /#[0-9a-fA-F]{3,8}\b/.test(z),
    ).length).toBe(1);
  });

  it("aucun dégradé décoratif n'entre par ce bloc", () => {
    expect(ohneKommentare(BLOC)).not.toMatch(/gradient\(/);
  });

  it("le mouvement du repli s'arrête quand on le demande", () => {
    const pile = [racine("hell"), SIDE, NAVEL, el("div", ["side-grp"]), el("div", ["side-grp-items"])];
    expect(R.wert(R.rechnen(pile, { breite: 1280, bewegung: "reduziert" }), "transition")).toBe("none");
    expect(R.wert(R.rechnen(pile, { breite: 1280, bewegung: "normal" }), "transition"),
      "et il bouge quand personne ne l'a interdit").not.toBe("none");
  });

  it("les menus restent sacrés : ce lot ne retire, ne renomme et ne fusionne rien", () => {
    // n°60. P3 touche au RENDU du menu et à l'état de son repli, jamais à
    // la liste des entrées : `NAVG` n'est pas de ce lot.
    expect(ohneKommentare(BLOC)).not.toMatch(/NAVG|DISPO_ALLOW/);
  });
});

// ============================================================
//  SECOND TOUR (29.09.2026) — LES ANCRES, LA LOUPE, LE GROUPE RENDU.
//  Clause 232 : « tout écran que tu livres porte des ancres stables
//  (data-anker ou id sur chaque zone et chaque geste) ». Ce qui suit le
//  MESURE sur les fichiers et sur la feuille, jamais sur une intention.
// ============================================================

const MOBBAR_JSX = quelle("modules/schale/components/Mobbar.jsx");
const KOPF_JSX = quelle("modules/schale/components/SchirmKopf.jsx");
const GRUPPE_JSX = quelle("modules/schale/components/SeitenGruppe.jsx");
const GLOCKE_JSX = quelle("modules/notifications/components/NotificationBell.jsx");
const LUPE_JSX = quelle("components/GlobalSearch.jsx");

/** Le CODE d'un fichier, sa prose retirée. Sans cela un banc lit ses propres
 *  commentaires : la première version de ces cas a échoué parce que
 *  `SeitenGruppe.jsx` CITE dans son en-tête le `reduce(` qu'il remplace, et
 *  que `GlobalSearch.jsx` cite le `color: C.slate` qu'il a retiré. Un banc
 *  qui se fait berner par une phrase ne mesure pas du code. */
const ohneJsKommentare = (src) => String(src)
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split(/\r?\n/).filter((z) => !/^\s*\/\//.test(z)).join("\n");

/** Les ancres LITTÉRALES d'un fichier : celles écrites en clair. */
const ankerLiteral = (src) =>
  [...String(src).matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);
/** Les RACINES d'ancre écrites en clair dans le code — entre guillemets ou
 *  dans un gabarit. Une ancre composée (`schale-mobbar-${e.id}`,
 *  `${a}-titel` où `a` vaut `schale-schirm-…`) n'a pas de valeur avant
 *  l'exécution : ce qu'on peut lire, c'est sa partie FIXE, et c'est tout ce
 *  que ce détecteur prétend rendre. Lui faire dire la valeur finale serait
 *  inventer. */
const ankerWurzel = (src) =>
  [...new Set([...ohneJsKommentare(src).matchAll(/["'`]\$?\{?[^"'`]*?(schale-[a-z0-9-]*)/g)]
    .map((m) => m[1]))];

describe("⑫ les ancres de la coque (clause 232)", () => {
  it("chaque pièce de la coque porte ses ancres, et toutes disent « schale- »", () => {
    const literales = [];
    for (const [nom, src] of [["Mobbar", MOBBAR_JSX], ["SchirmKopf", KOPF_JSX],
      ["SeitenGruppe", GRUPPE_JSX], ["NotificationBell", GLOCKE_JSX], ["GlobalSearch", LUPE_JSX]]) {
      expect(ohneJsKommentare(src), `${nom} ne pose aucun data-anker`).toMatch(/data-anker=/);
      const w = ankerWurzel(src);
      expect(w.length, `${nom} : aucune racine d'ancre lisible`).toBeGreaterThan(0);
      for (const x of w) expect(x, `${nom} : « ${x} » ne dit pas la coque`).toMatch(/^schale-/);
      literales.push(...ankerLiteral(src));
    }
    // Une ancre en double désignerait deux choses sous un seul nom : une
    // recette viserait alors la première, et personne ne saurait laquelle.
    // Seules les LITTÉRALES se comparent ainsi ; les composées portent l'id
    // de leur vue, unique par construction (S02, 06.09).
    const dubl = literales.filter((x, i) => literales.indexOf(x) !== i);
    expect([...new Set(dubl)], "deux pièces se disputent une ancre").toEqual([]);
    expect(literales.length, "et il y en a, de ces littérales").toBeGreaterThan(5);
  });

  it("les quatre zones de l'en-tête d'écran sont visables une par une", () => {
    for (const bout of ["-titel", "-sub", "-aktionen", "-zaehler"]) {
      expect(KOPF_JSX, `l'en-tête n'a pas d'ancre ${bout}`).toContain(`${bout}\`}`);
    }
    // Un écran qui ne se nomme pas n'invente pas un nom : il prend l'ancre
    // générique. Une ancre inventée se lirait comme un écran nommé.
    expect(KOPF_JSX).toContain('"schale-schirm"');
  });

  it("chaque GESTE de la barre mobile est visable, pas seulement la barre", () => {
    expect(ankerLiteral(MOBBAR_JSX)).toContain("schale-mobbar");
    expect(ankerLiteral(MOBBAR_JSX)).toContain("schale-mobbar-mehr");
    expect(MOBBAR_JSX, "chaque entrée porte l'id de sa vue").toContain("`schale-mobbar-${e.id}`");
  });

  it("la pastille de la cloche n'a PAS d'ancre, et c'est mesuré, pas oublié", () => {
    // `charte4b.sweep-29-09` (l.617) lit cette ligne au caractère près pour
    // prouver que le « 99+ » n'est pas une valeur inventée. Un attribut de
    // confort ne casse pas une garde qui mesure : la règle reste intacte,
    // et ce cas-ci est la trace du choix.
    expect(GLOCKE_JSX).toContain('<i className="nbell-badge">{anzahl > 99 ? "99+" : anzahl}</i>');
    // 10.10.2026 · Wortlaut 531 : une quatrième pièce est née, la carte
    // d'arrivée sous la cloche (« Neue Benachrichtigung »), avec son ancre.
    // La pastille, elle, reste sans : c'est ce que ce cas garde.
    expect(ankerLiteral(GLOCKE_JSX)).toEqual(
      ["schale-glocke", "schale-glocke-knopf", "schale-glocke-ruf", "schale-glocke-panel"],
    );
  });

  it("les gardes voisines de la loupe ne sont pas affaiblies", () => {
    // `agenten-bauD-app-zusage-kachel-feld` compte DEUX troncatures et exige
    // leurs deux `title`. P3 a retiré des couleurs en dur de ce JSX ; il n'a
    // pas le droit d'emporter ce que la garde mesure avec elles.
    expect((LUPE_JSX.match(/textOverflow: "ellipsis"/g) || []).length).toBe(2);
    expect(LUPE_JSX).toContain("<b title={r.titel}");
    expect(LUPE_JSX).toContain('title={r.art + (r.sub ? " · " + r.sub : "")}');
    expect(LUPE_JSX, "le refus d'un résultat sans écran dit toujours pourquoi (P054-2 : le motif juste, un refus de droit)")
      .toContain('tt("Für dein Profil nicht freigegeben")');
  });

  it("l'ancre d'un groupe se tire de son NOM, jamais de son rang", () => {
    expect(gruppenAnker("PLANUNG")).toBe("planung");
    expect(gruppenAnker("PERSONAL & KOSTEN")).toBe("personal-kosten");
    // Les signes allemands ne deviennent pas des tirets : « Büro » et
    // « Bro » ne seraient plus le même mot, et deux groupes pourraient
    // tomber sur la même ancre.
    expect(gruppenAnker("BÜRO & MASS")).toBe("buero-mass");
    expect(gruppenAnker("Größe")).toBe("groesse");
    // Un groupe sans nom ne fabrique pas d'ancre vide : `data-anker=""` ne
    // se vise pas, et il se lirait comme une ancre posée.
    expect(gruppenAnker("")).toBe("ohne-namen");
    expect(gruppenAnker(null)).toBe("ohne-namen");
    // STABLE : le même nom rend toujours la même ancre.
    expect(gruppenAnker("PLANUNG")).toBe(gruppenAnker(" planung "));
    // UNIQUE : deux noms qui ne diffèrent que par un tréma ne se confondent
    // pas. C'est la raison de la transcription — effacer le signe les
    // ferait tomber sur la même ancre, et une recette viserait au hasard.
    expect(gruppenAnker("BURO")).not.toBe(gruppenAnker("BÜRO"));
  });

  it("le nom d'ancre vit hors du composant : un nom se partage", () => {
    // Le lint l'a exigé (`react-refresh/only-export-components`), et il a
    // eu raison : le nom est aussi ce que la RECETTE vise, pas seulement ce
    // que le rendu écrit. Un banc qui doit monter React pour lire un nom ne
    // mesurerait plus un nom.
    expect(GRUPPE_JSX).toContain('import { gruppenAnker } from "../anker.js"');
    expect(ohneJsKommentare(GRUPPE_JSX), "le composant n'exporte que lui-même")
      .not.toMatch(/export (function|const) gruppenAnker/);
    expect(quelle("modules/schale/anker.js")).toContain("export function gruppenAnker");
  });

  it("TÉMOIN POSITIF · les deux lecteurs savent dire non, et ne lisent pas la prose", () => {
    expect(ankerLiteral('<div className="zz" />')).toEqual([]);
    expect(ankerWurzel("<div />")).toEqual([]);
    expect(ankerLiteral('<i data-anker="schale-zz" />')).toEqual(["schale-zz"]);
    expect(ankerWurzel("/* data-anker=\"schale-zz\" dans une phrase */")).toEqual([]);
    expect(ohneJsKommentare("// color: C.slate\nconst a=1;"), "une ligne de prose s'efface")
      .not.toMatch(/C\.slate/);
  });
});

describe("⑬ la loupe globale — ce qu'on a choisi se voit enfin", () => {
  const BGM = el("div", ["modal-bg"]);
  const MODAL = el("div", ["modal", "suche-modal"]);
  const LISTE = el("div", ["suche-treffer"]);
  const zeile = (aktiv) => el("button",
    aktiv ? ["team-pill", "suche-zeile", "suche-zeile-aktiv"] : ["team-pill", "suche-zeile"]);
  const pile = (aktiv, ...suite) => [racine("hell"), BGM, MODAL, LISTE, zeile(aktiv), ...suite];
  const pileT = (t, aktiv, ...suite) => [racine(t), BGM, MODAL, LISTE, zeile(aktiv), ...suite];

  it("LE DÉFAUT · la ligne choisie au clavier se distingue, dans les DEUX thèmes", () => {
    for (const t of ["hell", "dunkel"]) {
      const repos = R.rechnen(pileT(t, false), { breite: 1280, thema: t });
      const actif = R.rechnen(pileT(t, true), { breite: 1280, thema: t });
      expect(farbe(actif, "background", t), `${t} : le fond de la ligne choisie`)
        .not.toBe(farbe(repos, "background", t));
      expect(farbe(actif, "border-color", t), `${t} : son liseré`)
        .not.toBe(farbe(repos, "border-color", t));
    }
  });

  it("TÉMOIN POSITIF · deux lignes au repos, elles, sont identiques", () => {
    for (const t of ["hell", "dunkel"]) {
      const a = R.rechnen(pileT(t, false), { breite: 1280, thema: t });
      const b = R.rechnen(pileT(t, false), { breite: 1280, thema: t });
      expect(farbe(a, "background", t)).toBe(farbe(b, "background", t));
    }
  });

  it("MESURE · les quatre états se lisent, et le liseré tient les 3 d'un contour", () => {
    for (const t of ["hell", "dunkel"]) {
      for (const aktiv of [false, true]) {
        const m = R.rechnen(pileT(t, aktiv), { breite: 1280, thema: t });
        const fond = farbe(m, "background", t);
        const titre = farbe(R.rechnen(pileT(t, aktiv, el("span", []), el("b", [])), { breite: 1280, thema: t }), "color", t);
        const sous = farbe(R.rechnen(pileT(t, aktiv, el("span", []), el("em", ["fns"])), { breite: 1280, thema: t }), "color", t);
        expect(kontrast(titre, fond), `${t} · actif=${aktiv} : le titre`).toBeGreaterThanOrEqual(4.5);
        expect(kontrast(sous, fond), `${t} · actif=${aktiv} : le sous-titre`).toBeGreaterThanOrEqual(4.5);
      }
      const act = R.rechnen(pileT(t, true), { breite: 1280, thema: t });
      const repos = R.rechnen(pileT(t, false), { breite: 1280, thema: t });
      expect(kontrast(farbe(act, "border-color", t), farbe(repos, "background", t)),
        `${t} : le liseré de la ligne choisie se voit sur la surface voisine`).toBeGreaterThanOrEqual(3);
    }
  });

  it("MESURE · `--akzent-tinte` n'est PAS l'encre de `--akzent-weich`", () => {
    // La raison écrite dans le bloc, tenue par un chiffre : cette paire
    // rendrait 1,09 en sombre. Le jour où quelqu'un « simplifierait » la
    // règle en prenant l'encre qui porte le même mot, ce cas le dirait.
    const encre = jetonTief("--akzent-tinte", "dunkel");
    const doux = jetonTief("--akzent-weich", "dunkel");
    expect(kontrast(encre, doux), "elle ne s'inverse pas avec le thème").toBeLessThan(4.5);
    // Sur l'accent PLEIN, en revanche, elle est à sa place.
    expect(kontrast(encre, jetonTief("--akzent", "dunkel"))).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(jetonTief("--akzent-tinte", "hell"), jetonTief("--akzent", "hell"))).toBeGreaterThanOrEqual(4.5);
  });

  it("LE DÉFAUT · un résultat ne s'écrit plus en 11 px, et n'est plus une pastille", () => {
    const m = R.rechnen(pile(false), { breite: 1280 });
    expect(tief(m, "font-size", "hell"), "la taille vient de l'échelle")
      .toBe(jetonTief("--t-text", "hell"));
    expect(R.wert(m, "border-radius"), "le rayon d'une pastille rognait deux lignes")
      .not.toBe("999px");
    expect(tief(m, "border-radius", "hell")).toBe(jetonTief("--r-m", "hell"));
    const b = R.rechnen(pile(false, el("span", []), el("b", [])), { breite: 1280 });
    const f = R.rechnen(pile(false, el("span", []), el("em", ["fns"])), { breite: 1280 });
    expect(tief(b, "font-size", "hell")).toBe(jetonTief("--t-text", "hell"));
    expect(tief(f, "font-size", "hell")).toBe(jetonTief("--t-klein", "hell"));
  });

  it("la ligne est une cible au pouce à toute largeur, pas seulement au téléphone", () => {
    for (const w of [375, 1280]) {
      const m = R.rechnen(pile(false), { breite: w });
      expect(tief(m, "min-height", "hell"), `@${w} px`).toBe(jetonTief("--tap", "hell"));
    }
  });

  it("LE DÉFAUT · la liste suit le retrait de son champ, aux quatre largeurs", () => {
    for (const w of [375, 430, 560, 561, 1280]) {
      const liste = R.rechnen([racine("hell"), BGM, MODAL, LISTE], { breite: w });
      const champ = R.rechnen([racine("hell"), BGM, MODAL, el("input", ["inp", "suche-feld"])], { breite: w });
      expect(R.wert(liste, "margin-left"), `@${w} px : la liste et le champ n'ont pas le même bord`)
        .toBe(R.wert(champ, "margin-left"));
      expect(R.wert(liste, "margin-right")).toBe(R.wert(champ, "margin-right"));
    }
  });

  it("le retrait a bien QUITTÉ le JSX : écrit là, il ne suivrait pas la fenêtre", () => {
    expect(LUPE_JSX).not.toMatch(/margin:\s*"8px 22px 20px"/);
    expect(LUPE_JSX, "la liste garde sa classe, qui la rend visable").toContain('className="suche-treffer"');
  });

  it("LE DÉFAUT · l'en-tête de la loupe, croix comprise, reste sous la main", () => {
    const m = R.rechnen([racine("hell"), BGM, MODAL, el("div", ["modal-h"])], { breite: 375 });
    expect(R.wert(m, "position"), "sticky, jamais fixed : un ancêtre transformé recadrerait le fixed (n°301, n°438)")
      .toBe("sticky");
    expect(R.wert(m, "top")).toBe("0");
  });

  it("TÉMOIN NÉGATIF · les autres modales de la maison n'ont pas bougé", () => {
    const autre = R.rechnen([racine("hell"), BGM, el("div", ["modal"]), el("div", ["modal-h"])], { breite: 375 });
    expect(R.wert(autre, "position"), "une règle écrite pour un écran n'en change pas vingt")
      .not.toBe("sticky");
  });

  it("les couleurs en dur ont quitté le JSX de la loupe pour ces trois pièces", () => {
    // Elles étaient EN LIGNE, donc plus fortes que toute feuille : le
    // sous-titre et la flèche gardaient leur gris de thème clair en sombre.
    expect(ohneJsKommentare(LUPE_JSX)).not.toMatch(/color:\s*C\.slate\b/);
    expect(LUPE_JSX).toContain('className="suche-pfeil"');
    expect(LUPE_JSX).toContain('className="suche-ic"');
    for (const t of ["hell", "dunkel"]) {
      const p = R.rechnen(pileT(t, false, el("span", ["suche-pfeil"])), { breite: 1280, thema: t });
      const fond = farbe(R.rechnen(pileT(t, false), { breite: 1280, thema: t }), "background", t);
      expect(kontrast(farbe(p, "color", t), fond), `${t} : la flèche se lit`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("les classes que la loupe écrit sont toutes déclarées dans la feuille", () => {
    for (const cls of ["suche-modal", "suche-feld", "suche-treffer", "suche-zeile",
      "suche-zeile-aktiv", "suche-ic", "suche-pfeil"]) {
      expect(css, `.${cls} n'est déclarée nulle part`).toMatch(new RegExp(`\\.${cls}[\\s,.:{>]`));
    }
  });
});

describe("⑭ le groupe du menu, rendu : il dit enfin ce qu'il cache", () => {
  it("LE DÉFAUT · le titre annonce son état et ce qu'il ouvre", () => {
    // `.side-grp-h` d'App.jsx (l.3588) n'a ni `aria-expanded` ni
    // `aria-controls` : le chevron tourne pour l'oeil, et un lecteur
    // d'écran entend le même mot replié ou ouvert.
    expect(GRUPPE_JSX).toContain("aria-expanded={!!offen}");
    expect(GRUPPE_JSX).toContain("aria-controls={listeId}");
    // Et ce qu'il annonce existe vraiment : la liste porte cet id.
    expect(GRUPPE_JSX).toContain("id={listeId}");
    expect(GRUPPE_JSX).toContain("const listeId = `side-grp-items-${anker}`");
  });

  it("LE DÉFAUT · un compteur inconnu ne se peint pas en zéro", () => {
    // `{gb>0&&…}` : une file illisible rendait 0, donc aucune pastille,
    // donc « rien n'attend ». La pastille ne se dessine toujours pas — mais
    // le groupe le DIT, et son titre porte le motif.
    expect(GRUPPE_JSX).toContain('data-zaehler={pg.unbekannt ? "unbekannt"');
    expect(GRUPPE_JSX).toContain("title={pg.unbekannt ? tt(pg.titel) : \"\"}");
    // Le chiffre vient de `zaehler.js`, pas d'une somme de sept sources.
    // (Sur le CODE : l'en-tête du fichier CITE le `reduce(` qu'il remplace.)
    expect(ohneJsKommentare(GRUPPE_JSX)).not.toMatch(/reduce\(\s*\(s\s*,/);
    expect(GRUPPE_JSX, "et la prose dit toujours ce qu'elle remplace").toMatch(/reduce\(/);
    // Et ce que `pastille` décide est bien ce que le rendu suit.
    expect(pastille({ wert: null, grund: "zz-motif" })).toEqual(
      { zeigen: false, text: "", titel: "zz-motif", unbekannt: true },
    );
    expect(pastille({ wert: 0, grund: null }).zeigen, "un zéro se tait").toBe(false);
  });

  it("chaque entrée reste visable par l'id de sa vue, jamais par son libellé", () => {
    // S02 (06.09) : DEUX entrées portent le même libellé à la lettre.
    expect(GRUPPE_JSX).toContain("data-view={id}");
    expect(GRUPPE_JSX).toContain("`schale-eintrag-${id}`");
    expect(GRUPPE_JSX).toContain('aria-current={view === id ? "page" : undefined}');
  });

  it("le nom d'un groupe peut rétrécir, il ne se coupe pas", () => {
    const m = R.rechnen(
      [racine("hell"), SIDE, NAVEL, el("div", ["side-grp"]), el("button", ["side-grp-h"]), el("span", ["side-grp-name"])],
      { breite: 375 },
    );
    expect(R.wert(m, "min-width"), "sinon le chevron sort de la barre").toBe("0");
    // Un texte coupé sans `title` est ce que la charte interdit : ce nom
    // passe à la ligne au lieu d'être tronqué.
    expect(R.wert(m, "text-overflow")).toBe(null);
    expect(R.wert(m, "white-space")).not.toBe("nowrap");
  });

  it("les classes que le groupe écrit sont toutes déclarées dans la feuille", () => {
    for (const cls of ["side-grp", "gopen", "side-grp-h", "side-grp-items",
      "side-grp-name", "grp-caret", "grp-alert", "badge"]) {
      expect(css, `.${cls} n'est déclarée nulle part`).toMatch(new RegExp(`\\.${cls}[\\s,.:{>]`));
    }
  });

  it("il ne navigue pas lui-même : la garde de droit reste sur le chemin", () => {
    // `go()` relit les droits (Q20) et refuse EN LE DISANT. Un `setView`
    // nu contournerait la garde — c'est le trou (1) du 03.09.
    expect(GRUPPE_JSX).toContain("onGo && onGo(id)");
    expect(GRUPPE_JSX).not.toMatch(/setView\(/);
  });
});
