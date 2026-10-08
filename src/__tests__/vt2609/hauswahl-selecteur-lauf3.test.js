// ============================================================
//  LAUF 3 · LE SÉLECTEUR DE LA MAISON DES SONDES, AU BANC (08.10.2026).
//  Source jugée : scripts/v10/schirm/proben/_hauswahl.mjs
//  Fait mesuré qui l'a fait naître : 08.10 au soir, staging, paquet CbCej41A
//  — `vt2609-wirtschaft` et `vt2609-buero-monat` sortaient BLOCKED
//  « introuvable » parce qu'elles posaient la valeur d'un `<select>` par
//  `HTMLSelectElement` sur un écran où la liste est une JosanWahl
//  (clause 459).
//
//  CE QUE CE BANC JUGE, et pourquoi au banc. Tout ce qui DÉCIDE dans le
//  sélecteur est pur : quelle forme est l'élément, quelle option correspond
//  et à quel NIVEAU, ce qu'il refuse et avec quel motif. La doublure DOM
//  (./hauswahl-doublure-dom.js) imite les deux formes comme l'app les rend,
//  y compris le point qui a cassé les sondes : sur une JosanWahl FERMÉE, les
//  options n'existent pas dans le DOM, et la feuille vit dans `body`
//  (clause 511), pas sous son bouton.
//
//  CHAQUE LOI PORTE SON TÉMOIN POSITIF ET SON TÉMOIN NÉGATIF. Un juge qui ne
//  sait que dire oui ne juge rien ([[un-pass-qui-commente-le-desastre]]), et
//  le défaut que ce module ferme est précisément un refus MUET : un `false`
//  sans motif obligeait à rejouer la recette pour savoir ce qu'elle avait vu.
// ============================================================
import { describe, test, expect } from "vitest";
import {
  waehlen, lireWahl, wahlFinden, wahlOptionenLesen, treffer, istSelektor, selektorVon,
  monatMarken, monatSetzen, JOSAN_LOCALES,
} from "../../../scripts/v10/schirm/proben/_hauswahl.mjs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
import { atelier, nativSelect, hauswahl, Elt } from "./hauswahl-doublure-dom.js";

const BAUSTELLEN = [
  { wert: "", text: "— wählen —" },
  { wert: "B01", text: "B01 · Hauptbahnhof Nord" },
  { wert: "B04", text: "B04 · Gleis 7 Süd" },
  { wert: "B09", text: "B09 · Stellwerk", gesperrt: true },
];

/** Un greffier de banc : il garde ce que le sélecteur lui DIT. */
const greffier = () => {
  const mesures = [];
  return { mesures, mesure: (cle, wert) => mesures.push({ cle, wert }) };
};

// ------------------------------------------------------------
//  ① UNE ANCRE N'EST PAS UN SÉLECTEUR — le point d'une ancre de la maison.
// ------------------------------------------------------------
describe("① une ancre de la maison porte des points, et un point n'est pas une classe", () => {
  test("témoin POSITIF — `wirtschaft.baustelle-wahl` est lue comme une ANCRE, pas comme `wirtschaft` + classe `baustelle-wahl`", () => {
    expect(istSelektor("wirtschaft.baustelle-wahl")).toBe(false);
    expect(selektorVon("wirtschaft.baustelle-wahl"))
      .toBe('[data-anker="wirtschaft.baustelle-wahl"],[data-testid="wirtschaft.baustelle-wahl"],#wirtschaft\\.baustelle-wahl');
  });

  test("témoin NÉGATIF — une vraie écriture CSS reste un sélecteur et n'est pas enveloppée", () => {
    for (const s of [".jw-knopf", "#mois", '[data-anker="x"]', ".sec select", "div > select"]) {
      expect(istSelektor(s)).toBe(true);
      expect(selektorVon(s)).toBe(s);
    }
  });
});

// ------------------------------------------------------------
//  ② LA FORME SE LIT SUR L'ÉLÉMENT, ET ELLE EST NOMMÉE.
// ------------------------------------------------------------
describe("② `art` nomme la forme : un verdict ne dit pas « ok » sans dire à quoi il a parlé", () => {
  test("témoin POSITIF — un <select> natif est reconnu `nativ`, avec ses options lisibles sans l'ouvrir", async () => {
    const { page } = atelier([nativSelect({ anker: "kge-art", optionen: BAUSTELLEN, wert: "B01" })]);
    const f = await wahlFinden(page, "kge-art");
    expect(f.ok).toBe(true);
    expect(f.art).toBe("nativ");
    expect(f.optionen).toHaveLength(4);
    expect(f.text).toBe("B01 · Hauptbahnhof Nord");
    expect(f.wert).toBe("B01");
    expect(f.blattWeg).toBe(null);
  });

  test("témoin POSITIF — une JosanWahl est reconnue `hauswahl`, et ses options sont ABSENTES feuille fermée", async () => {
    const h = hauswahl({ anker: "wirtschaft.baustelle-wahl", optionen: BAUSTELLEN, wert: "B04" });
    const { page } = atelier([h.hülle]);
    const f = await wahlFinden(page, "wirtschaft.baustelle-wahl");
    expect(f.ok).toBe(true);
    expect(f.art).toBe("hauswahl");
    expect(f.text).toBe("B04 · Gleis 7 Süd");
    // Le cœur du défaut du 08.10 : rien à lire tant que la feuille est fermée.
    expect(f.optionen).toBe(null);
    expect(f.wert).toBe(null);
    expect(f.blattWeg).toBe('[data-anker="wirtschaft.baustelle-wahl.blatt"]');
    expect(f.blattWegArt).toBe("anker");
  });

  test("témoin NÉGATIF — un élément qui n'est NI l'un NI l'autre est refusé avec son motif, et `art` vaut null", async () => {
    const champ = new Elt("input", { "data-anker": "lohn.stunden" });
    const { page } = atelier([champ]);
    const f = await wahlFinden(page, "lohn.stunden");
    expect(f.ok).toBe(false);
    expect(f.art).toBe(null);
    expect(f.grund).toMatch(/n.est pas une liste de choix/);
    expect(f.grund).toMatch(/input/);
  });

  test("témoin NÉGATIF — une ancre absente ne rend jamais un `false` muet", async () => {
    const { page } = atelier([nativSelect({ anker: "kge-art", optionen: BAUSTELLEN })]);
    const f = await wahlFinden(page, "kge-ma");
    expect(f.ok).toBe(false);
    expect(typeof f.grund).toBe("string");
    expect(f.grund.length).toBeGreaterThan(20);
    expect(f.grund).toMatch(/kge-ma/);
  });
});

// ------------------------------------------------------------
//  ③ LE GESTE, DE LA FORME QUE L'ÉLÉMENT A.
// ------------------------------------------------------------
describe("③ `waehlen` pose la valeur sous les deux formes, et dit laquelle", () => {
  test("témoin POSITIF — natif : la valeur se pose par le setter du prototype et `change` part", async () => {
    const sel = nativSelect({ anker: "kge-art", optionen: BAUSTELLEN, wert: "" });
    const { page } = atelier([sel]);
    const o = greffier();
    const r = await waehlen(page, o, "kge-art", "B04 · Gleis 7 Süd");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("nativ");
    expect(r.treffer).toBe("genau");
    expect(r.wert).toBe("B04");
    expect(sel.value).toBe("B04");
    expect(sel.getroffen).toContain("event:change");
    // Le greffier a reçu la forme, pas seulement le oui.
    expect(o.mesures).toHaveLength(1);
    expect(o.mesures[0].wert.art).toBe("nativ");
  });

  test("témoin POSITIF — natif : la VALEUR est acceptée comme clef, et le niveau le dit", async () => {
    const sel = nativSelect({ anker: "kge-art", optionen: BAUSTELLEN });
    const { page } = atelier([sel]);
    const r = await waehlen(page, null, "kge-art", "B01");
    expect(r.ok).toBe(true);
    expect(r.treffer).toBe("wert");
    expect(sel.value).toBe("B01");
  });

  test("témoin POSITIF — hauswahl : la feuille s'ouvre, la ligne est cliquée, et le bouton AFFICHE le choix", async () => {
    const h = hauswahl({ anker: "wirtschaft.baustelle-wahl", optionen: BAUSTELLEN });
    const { page, document: dok } = atelier([h.hülle]);
    const o = greffier();
    const r = await waehlen(page, o, "wirtschaft.baustelle-wahl", "B04 · Gleis 7 Süd");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("hauswahl");
    expect(r.treffer).toBe("genau");
    expect(r.text).toBe("B04 · Gleis 7 Süd");
    // La valeur n'est pas lisible sur une hauswahl, et le verdict ne l'invente pas.
    expect(r.wert).toBe(null);
    expect(h.spanne.textContent).toBe("B04 · Gleis 7 Süd");
    // La feuille est repartie : la sonde ne laisse pas une feuille ouverte
    // derrière elle, qu'un geste suivant ramasserait.
    expect(dok.querySelector(".jw-blatt")).toBe(null);
    expect(o.mesures[0].wert.art).toBe("hauswahl");
    expect(o.mesures[0].wert.blattWeg).toBe("anker");
  });

  test("témoin POSITIF — hauswahl SANS ancre (215 des 268 de l'app) : feuille FERMÉE elle n'a pas de nom, OUVERTE elle en a un", async () => {
    const h = hauswahl({ anker: "peu-importe", optionen: BAUSTELLEN, ohneAnker: true, ariaControls: "r7-blatt", testid: "fg-baustelle" });
    const { page } = atelier([h.hülle]);
    // Fermée : `aria-controls` n'existe pas encore (JosanWahl ne le pose qu'à
    // l'ouverture). Le verdict le DIT au lieu de prétendre nommer la feuille.
    const f = await wahlFinden(page, { innerhalb: ".jw", index: 0 });
    expect(f.ok).toBe(true);
    expect(f.blattWegArt).toBe("noch-unbenannt");
    // Le geste rouvre la question : le bouton ouvert nomme sa feuille.
    const r = await waehlen(page, null, { innerhalb: ".jw", index: 0 }, "B01 · Hauptbahnhof Nord");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("hauswahl");
    expect(r.blattWegArt).toBe("aria-controls");
    expect(h.spanne.textContent).toBe("B01 · Hauptbahnhof Nord");
  });

  test("témoin NÉGATIF — une option absente REFERME la feuille et DIT les options vues", async () => {
    const h = hauswahl({ anker: "wirtschaft.baustelle-wahl", optionen: BAUSTELLEN });
    const { page, document: dok, escapes } = atelier([h.hülle]);
    const r = await waehlen(page, null, "wirtschaft.baustelle-wahl", "B77 · Werkstatt");
    expect(r.ok).toBe(false);
    expect(r.art).toBe("hauswahl");
    expect(r.grund).toMatch(/B77/);
    expect(r.grund).toMatch(/B04 · Gleis 7 Süd/);
    expect(r.optionen).toContain("B01 · Hauptbahnhof Nord");
    // La feuille se referme par un second clic sur son bouton, pas par
    // Échap, qui n'atteint pas la feuille (audit lot 9, 09.10).
    expect(escapes).not.toContain("Escape");
    expect(h.knopf.getAttribute("aria-expanded")).toBe("false");
    expect(dok.querySelector(".jw-blatt")).toBe(null);
    // Et rien n'a été choisi : un refus ne pose pas une valeur voisine.
    expect(h.spanne.textContent).toBe("— wählen —");
  });

  test("témoin NÉGATIF — une option absente d'un <select> natif dit aussi les options vues", async () => {
    const sel = nativSelect({ anker: "kge-art", optionen: BAUSTELLEN });
    const { page } = atelier([sel]);
    const r = await waehlen(page, null, "kge-art", "B77");
    expect(r.ok).toBe(false);
    expect(r.art).toBe("nativ");
    expect(r.grund).toMatch(/B77/);
    expect(r.grund).toMatch(/B01 · Hauptbahnhof Nord/);
    expect(sel.value).toBe("");
  });

  test("témoin NÉGATIF — une option `gesperrt` est REFUSÉE, sous les deux formes, sans clic", async () => {
    const sel = nativSelect({ anker: "kge-art", optionen: BAUSTELLEN });
    const a = atelier([sel]);
    const rn = await waehlen(a.page, null, "kge-art", "B09 · Stellwerk");
    expect(rn.ok).toBe(false);
    expect(rn.grund).toMatch(/désactivée/);
    expect(sel.value).toBe("");

    const h = hauswahl({ anker: "wirtschaft.baustelle-wahl", optionen: BAUSTELLEN });
    const b = atelier([h.hülle]);
    const rh = await waehlen(b.page, null, "wirtschaft.baustelle-wahl", "B09 · Stellwerk");
    expect(rh.ok).toBe(false);
    expect(rh.grund).toMatch(/gesperrt/);
    expect(h.spanne.textContent).toBe("— wählen —");
  });

  test("témoin NÉGATIF — une liste DÉSACTIVÉE n'est pas cliquée, et son `title` est rendu", async () => {
    const h = hauswahl({ anker: "lnw.baustelle-waehlen", optionen: BAUSTELLEN, disabled: true });
    h.knopf.attrs.title = "Gesperrt";
    const { page } = atelier([h.hülle]);
    const r = await waehlen(page, null, "lnw.baustelle-waehlen", "B01 · Hauptbahnhof Nord");
    expect(r.ok).toBe(false);
    expect(r.art).toBe("hauswahl");
    expect(r.grund).toMatch(/DÉSACTIVÉE/);
    expect(r.grund).toMatch(/Gesperrt/);
    expect(h.knopf.getroffen).not.toContain("click");
  });

  test("témoin NÉGATIF — une feuille VIDE n'est pas « option manquante », et le motif les distingue", async () => {
    const h = hauswahl({ anker: "ln-postfach.zu-baustelle", optionen: [] });
    const { page } = atelier([h.hülle]);
    const r = await waehlen(page, null, "ln-postfach.zu-baustelle", "B01");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/ouverte et VIDE/);
    expect(r.grund).toMatch(/pas une option manquante/);
    expect(r.optionen).toEqual([]);
  });

  test("témoin NÉGATIF — une VALEUR seule sur une hauswahl est refusée, et le motif dit quoi faire", async () => {
    const h = hauswahl({ anker: "wirtschaft.baustelle-wahl", optionen: BAUSTELLEN });
    const { page } = atelier([h.hülle]);
    const r = await waehlen(page, null, "wirtschaft.baustelle-wahl", { wert: "B04" });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/n'existe pas dans le DOM de la feuille/);
    expect(r.grund).toMatch(/Donne le texte affiché/);
    expect(h.spanne.textContent).toBe("— wählen —");
  });

  test("la MÊME valeur avec son texte passe sur les deux formes — c'est l'écriture que les sondes converties emploient", async () => {
    const sel = nativSelect({ anker: "x", optionen: BAUSTELLEN });
    const a = atelier([sel]);
    const rn = await waehlen(a.page, null, "x", { wert: "B04", text: "B04 · Gleis 7 Süd" });
    expect(rn.ok).toBe(true);
    expect(rn.treffer).toBe("wert");

    const h = hauswahl({ anker: "x", optionen: BAUSTELLEN });
    const b = atelier([h.hülle]);
    const rh = await waehlen(b.page, null, "x", { wert: "B04", text: "B04 · Gleis 7 Süd" });
    expect(rh.ok).toBe(true);
    expect(rh.treffer).toBe("genau");
  });

  test("témoin NÉGATIF — un <select multiple> est NOMMÉ, jamais cliqué au hasard", async () => {
    const sel = nativSelect({ anker: "mehr", optionen: BAUSTELLEN, multiple: true });
    const { page } = atelier([sel]);
    const r = await waehlen(page, null, "mehr", "B01 · Hauptbahnhof Nord");
    expect(r.ok).toBe(false);
    expect(r.art).toBe("nativ");
    expect(r.grund).toMatch(/multiple/);
  });

  test("témoin NÉGATIF — une feuille RECOUVERTE (le défaut de la clause 511) est refusée avant le clic", async () => {
    const h = hauswahl({ anker: "lnw.baustelle-waehlen", optionen: BAUSTELLEN });
    const voile = new Elt("div", { class: "content" });
    // Le point du milieu de chaque ligne rend `.content` : c'est exactement
    // ce que la section à overflow caché faisait le 08.10 à 15 h 12.
    const { page } = atelier([h.hülle, voile], { punktRendert: () => voile });
    const r = await waehlen(page, null, "lnw.baustelle-waehlen", "B01 · Hauptbahnhof Nord");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/recouverte ou coupée/);
    expect(r.grund).toMatch(/DIV\.content/);
    expect(h.spanne.textContent).toBe("— wählen —");
  });
});

// ------------------------------------------------------------
//  ④ LE NIVEAU DE CORRESPONDANCE EST RENDU : un « contient » ne se lit
//     jamais comme un « égale ».
// ------------------------------------------------------------
describe("④ `treffer` nomme le niveau — un nom qui ne dit pas la valeur cache un choix voisin", () => {
  // Les valeurs sont volontairement ÉTRANGÈRES aux libellés : une valeur qui
  // serait aussi un morceau d'un libellé ne prouverait rien sur la clef qui a
  // servi.
  const O = [{ wert: "k7", text: "Bauleiter" }, { wert: "k8", text: "Bauleiter Nord" }, { wert: "k9", text: "TEAMLEITER" }];

  test("témoin POSITIF — l'égalité exacte GAGNE sur le « contient », même quand les deux existent", () => {
    const t = treffer(O, "Bauleiter", "hauswahl");
    expect(t).toEqual({ i: 0, niveau: "genau" });
  });

  test("témoin POSITIF — la casse et le « contient » sont servis, mais NOMMÉS", () => {
    expect(treffer(O, "teamleiter", "hauswahl")).toEqual({ i: 2, niveau: "gleich-ohne-schrift" });
    expect(treffer(O, "leiter Nord", "hauswahl")).toEqual({ i: 1, niveau: "enthalten" });
  });

  test("témoin POSITIF — un rang reste un rang, et il le dit", () => {
    expect(treffer(O, 1, "hauswahl")).toEqual({ i: 1, niveau: "rang" });
  });

  test("témoin POSITIF — une LISTE de fragments exige TOUS les fragments, et le niveau le dit", () => {
    const K = [
      { wert: "a", text: "Kasten Hasan Y." },
      { wert: "b", text: "Kasten Hasan Y. · Nr. 7" },
    ];
    expect(treffer(K, ["Hasan", "Nr. 7"], "hauswahl")).toEqual({ i: 1, niveau: "enthalten-alle" });
  });

  test("témoin NÉGATIF — un seul fragment manquant et la liste ne désigne RIEN (pas le voisin)", () => {
    const K = [{ wert: "a", text: "Kasten Hasan Y." }];
    expect(treffer(K, ["Hasan", "Nr. 7"], "hauswahl")).toEqual({ i: -1, niveau: null });
    expect(treffer(K, [], "hauswahl")).toEqual({ i: -1, niveau: null });
  });

  test("témoin NÉGATIF — rien ne correspond : `i` vaut -1 et `niveau` vaut null, jamais 0", () => {
    expect(treffer(O, "Polier", "hauswahl")).toEqual({ i: -1, niveau: null });
    expect(treffer(O, 9, "hauswahl")).toEqual({ i: -1, niveau: null });
  });

  test("témoin NÉGATIF — la VALEUR ne sert que sur un natif : sur une hauswahl elle n'est pas une clef", () => {
    expect(treffer(O, "k7", "nativ")).toEqual({ i: 0, niveau: "wert" });
    expect(treffer(O, "k7", "hauswahl")).toEqual({ i: -1, niveau: null });
  });
});

// ------------------------------------------------------------
// ------------------------------------------------------------
//  ⑨ UN PICTOGRAMME DE TÊTE N'EST PAS UN NOM, ET `genau` REFUSE L'INCLUSION.
// ------------------------------------------------------------
describe("⑨ l'égalité d'un nom survit à son pictogramme, et `genau` refuse un homonyme plus long", () => {
  const HAEUSER = [
    { wert: "u1", text: "🏠 VT2609-U01 Mannheim" },
    { wert: "u2", text: "🏠 VT2609-U01 Mannheim Nord" },
  ];

  test("témoin POSITIF — « VT2609-U01 Mannheim » égale « 🏠 VT2609-U01 Mannheim », et le niveau le DIT", () => {
    expect(treffer(HAEUSER, "VT2609-U01 Mannheim", "hauswahl"))
      .toEqual({ i: 0, niveau: "ohne-zeichen" });
  });

  test("témoin POSITIF — l'égalité sans pictogramme GAGNE sur le « contient » du voisin plus long", async () => {
    const h = hauswahl({ anker: "vertrag.haus", optionen: HAEUSER });
    const { page } = atelier([h.hülle]);
    const r = await waehlen(page, null, "vertrag.haus", "VT2609-U01 Mannheim", { genau: true });
    expect(r.ok).toBe(true);
    expect(r.treffer).toBe("ohne-zeichen");
    expect(h.spanne.textContent).toBe("🏠 VT2609-U01 Mannheim");
  });

  test("témoin NÉGATIF — `genau` refuse un choix qui ne tiendrait que par inclusion, et ne clique RIEN", async () => {
    const h = hauswahl({ anker: "vertrag.haus", optionen: [{ wert: "u2", text: "🏠 VT2609-U01 Mannheim Nord" }] });
    const { page, document: dok } = atelier([h.hülle]);
    const r = await waehlen(page, null, "vertrag.haus", "VT2609-U01 Mannheim", { genau: true });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/opts\.genau/);
    expect(r.grund).toMatch(/que par inclusion/);
    expect(h.spanne.textContent).toBe("— wählen —");
    expect(dok.querySelector(".jw-blatt")).toBe(null);
  });

  test("témoin NÉGATIF — le même refus sur un <select> natif, et sans poser de valeur", async () => {
    const sel = nativSelect({ anker: "vertrag.haus", optionen: [{ wert: "u2", text: "🏠 VT2609-U01 Mannheim Nord" }] });
    const { page } = atelier([sel]);
    const r = await waehlen(page, null, "vertrag.haus", "VT2609-U01 Mannheim", { genau: true });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/que par inclusion/);
    expect(sel.value).toBe("");
  });

  test("sans `genau`, l'inclusion sert encore — mais elle est NOMMÉE comme telle", async () => {
    const h = hauswahl({ anker: "vertrag.haus", optionen: [{ wert: "u2", text: "🏠 VT2609-U01 Mannheim Nord" }] });
    const { page } = atelier([h.hülle]);
    const r = await waehlen(page, null, "vertrag.haus", "VT2609-U01 Mannheim");
    expect(r.ok).toBe(true);
    expect(r.treffer).toBe("enthalten");
  });
});

//  ⑤ LA LECTURE — ce que l'écran MONTRE, et ce qu'il ne montre pas.
// ------------------------------------------------------------
describe("⑤ `lireWahl` rend la valeur affichée sous les deux formes", () => {
  test("témoin POSITIF — natif : le texte de l'option choisie ET sa valeur", async () => {
    const { page } = atelier([nativSelect({ anker: "kst-typ", optionen: BAUSTELLEN, wert: "B04" })]);
    const r = await lireWahl(page, "kst-typ");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("nativ");
    expect(r.text).toBe("B04 · Gleis 7 Süd");
    expect(r.wert).toBe("B04");
    expect(r.leer).toBe(false);
  });

  test("témoin POSITIF — hauswahl : le texte du bouton, et `wert` NULL qui dit son ignorance", async () => {
    const h = hauswahl({ anker: "kunden.typ", optionen: BAUSTELLEN, wert: "B01" });
    const { page } = atelier([h.hülle]);
    const r = await lireWahl(page, "kunden.typ");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("hauswahl");
    expect(r.text).toBe("B01 · Hauptbahnhof Nord");
    expect(r.wert).toBe(null);
    expect(r.leer).toBe(false);
    // La flèche ▾ du bouton n'est pas une partie de la valeur.
    expect(r.text).not.toMatch(/▾/);
  });

  test("témoin POSITIF — un choix VIDE se lit comme vide, sous les deux formes, et non comme son placeholder", async () => {
    const a = atelier([nativSelect({ anker: "n", optionen: BAUSTELLEN, wert: "" })]);
    const rn = await lireWahl(a.page, "n");
    expect(rn.leer).toBe(true);

    // ATTENTION : `BAUSTELLEN[0]` porte la valeur "" ; sur une JosanWahl c'est
    // un CHOIX comme un autre (le composant la trouve). Le vide se mesure donc
    // sur une valeur qu'aucune option ne porte — c'est ce que l'app rend quand
    // rien n'est encore choisi et qu'aucune option ne vaut "".
    const h = hauswahl({ anker: "h", optionen: BAUSTELLEN.slice(1), wert: "" });
    const b = atelier([h.hülle]);
    const rh = await lireWahl(b.page, "h");
    expect(rh.leer).toBe(true);
    expect(rh.text).toBe("— wählen —");
  });

  test("témoin NÉGATIF — une cible absente rend un motif, jamais une chaîne vide qui passerait pour un choix vide", async () => {
    const { page } = atelier([new Elt("div", { class: "sec" })]);
    const r = await lireWahl(page, "kunden.typ");
    expect(r.ok).toBe(false);
    expect(r.text).toBe(null);
    expect(r.grund).toMatch(/kunden\.typ/);
  });
});

// ------------------------------------------------------------
//  ⑥ TROUVER LA LISTE SANS SON ANCRE — par rang, et par le texte qu'elle
//     porte, puisque 215 JosanWahl de l'app n'ont aucune ancre.
// ------------------------------------------------------------
describe("⑥ une liste sans ancre se trouve par son rang ou par son libellé, et la voie est dite", () => {
  const monter = () => {
    const sec = new Elt("div", { class: "sec" });
    const a = hauswahl({ anker: "", optionen: [{ wert: "", text: "Mitarbeiter wählen" }, { wert: "m01", text: "Hasan Y." }], ohneAnker: true, platzhalter: "Mitarbeiter wählen" });
    const b = hauswahl({ anker: "", optionen: [{ wert: "", text: "Monat wählen" }, { wert: "2026-09", text: "September 2026" }], ohneAnker: true, platzhalter: "Monat wählen" });
    sec.anfuegen(a.hülle, b.hülle);
    return { sec, a, b };
  };

  test("témoin POSITIF — le RANG dans un conteneur sert les deux formes de la même façon", async () => {
    const { sec, b } = monter();
    const { page } = atelier([sec]);
    const r = await waehlen(page, null, { innerhalb: ".sec", index: 1 }, "September 2026");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("hauswahl");
    expect(b.spanne.textContent).toBe("September 2026");
  });

  test("témoin POSITIF — `enthaelt` trouve la liste par la ligne AFFICHÉE, feuille fermée, et le dit", async () => {
    const { sec, a } = monter();
    const { page } = atelier([sec]);
    const f = await wahlFinden(page, { innerhalb: ".sec", enthaelt: "Mitarbeiter wählen" });
    expect(f.ok).toBe(true);
    expect(f.erkanntDurch).toBe("ligne-affichee");
    const r = await waehlen(page, null, { innerhalb: ".sec", enthaelt: "Mitarbeiter wählen" }, "Hasan Y.");
    expect(r.ok).toBe(true);
    expect(a.spanne.textContent).toBe("Hasan Y.");
  });

  test("témoin POSITIF — `enthaelt` sur un natif passe par ses OPTIONS, et la voie diffère", async () => {
    const sec = new Elt("div", { class: "sec" });
    sec.anfuegen(nativSelect({ anker: "", optionen: [{ wert: "", text: "Mitarbeiter wählen" }, { wert: "m01", text: "Hasan Y." }] }));
    const { page } = atelier([sec]);
    const f = await wahlFinden(page, { innerhalb: ".sec", enthaelt: "Mitarbeiter wählen" });
    expect(f.ok).toBe(true);
    expect(f.art).toBe("nativ");
    expect(f.erkanntDurch).toBe("option-nativ");
  });

  test("témoin NÉGATIF — un rang qui n'existe pas dit COMBIEN de listes il a vues", async () => {
    const { sec } = monter();
    const { page } = atelier([sec]);
    const r = await waehlen(page, null, { innerhalb: ".sec", index: 5 }, "peu importe");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/n° 5/);
    expect(r.grund).toMatch(/2 candidate/);
  });

  test("témoin POSITIF — une liste SANS BOÎTE ne compte pas dans le rang : c'est ce que les sondes filtraient déjà", async () => {
    const { sec, a, b } = monter();
    a.knopf.boite = { left: 0, top: 0, width: 0, height: 0 };  // repliée
    const { page } = atelier([sec]);
    const r = await waehlen(page, null, { innerhalb: ".sec", index: 0 }, "September 2026");
    expect(r.ok).toBe(true);
    // Le rang 0 désigne donc la SECONDE liste du DOM, la seule visible.
    expect(b.spanne.textContent).toBe("September 2026");
    expect(a.spanne.textContent).toBe("Mitarbeiter wählen");
  });

  test("témoin NÉGATIF — toutes repliées : le motif dit « existent sans boîte », jamais « absentes »", async () => {
    const { sec, a, b } = monter();
    a.knopf.boite = { left: 0, top: 0, width: 0, height: 0 };
    b.knopf.boite = { left: 0, top: 0, width: 0, height: 0 };
    const { page } = atelier([sec]);
    const r = await waehlen(page, null, { innerhalb: ".sec", index: 0 }, "x");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/existent dans le DOM mais AUCUNE n'a de boîte/);
    expect(r.grund).toMatch(/ce n'est pas une absence/);
  });

  test("témoin NÉGATIF — un conteneur absent est nommé comme tel, pas comme une liste manquante", async () => {
    const { sec } = monter();
    const { page } = atelier([sec]);
    const r = await waehlen(page, null, { innerhalb: ".nirgends", index: 0 }, "x");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/conteneur \.nirgends est absent/);
  });

  test("témoin NÉGATIF — `enthaelt` qui ne trouve rien rend les libellés LUS", async () => {
    const { sec } = monter();
    const { page } = atelier([sec]);
    const f = await wahlFinden(page, { innerhalb: ".sec", enthaelt: "Fahrzeug wählen" });
    expect(f.ok).toBe(false);
    expect(f.grund).toMatch(/Fahrzeug wählen/);
    expect(f.grund).toMatch(/Mitarbeiter wählen/);
    expect(f.grund).toMatch(/Monat wählen/);
  });
});

// ------------------------------------------------------------
//  ⑧ LE CONTENEUR QUI N'A PAS DE NOM — « la section dont l'onglet dit 🎯 ».
//     Les sondes le trouvaient ainsi faute d'ancre ; le module le fait une
//     fois pour toutes, au lieu de soixante fois à la main.
// ------------------------------------------------------------
describe("⑧ un conteneur se désigne aussi par ce qu'il PORTE et par le texte de son onglet", () => {
  const sektion = (zeichen, mitPanel, optionen) => {
    const s = new Elt("section", { class: "sec" });
    const t = new Elt("div", { class: "sec-n" });
    t.eigenText = zeichen;
    s.anfuegen(t);
    let h = null;
    if (mitPanel) {
      const p = new Elt("div", { class: "ln-panel" });
      h = hauswahl({ anker: "", optionen, ohneAnker: true, platzhalter: "— wählen —" });
      p.anfuegen(h.hülle);
      s.anfuegen(p);
    }
    return { s, h };
  };

  test("témoin POSITIF — parmi trois sections, celle dont `.sec-n` dit 🎯 ET qui porte `.ln-panel`", async () => {
    const a = sektion("€", true, [{ wert: "x", text: "Autre liste" }]);
    const b = sektion("🎯", false, []);
    const c = sektion("🎯", true, [{ wert: "", text: "— wählen —" }, { wert: "r7", text: "Nr. 7 · Gleis Süd" }]);
    const { page } = atelier([a.s, b.s, c.s]);
    const r = await waehlen(page, null,
      { innerhalb: { sel: "section.sec", hat: ".ln-panel", textSel: ".sec-n", text: "🎯" }, index: 0 },
      "Nr. 7 · Gleis Süd");
    expect(r.ok).toBe(true);
    expect(c.h.spanne.textContent).toBe("Nr. 7 · Gleis Süd");
    // Et la liste de la section € n'a pas bougé d'un cran.
    expect(a.h.spanne.textContent).toBe("— wählen —");
  });

  test("témoin NÉGATIF — aucune section ne répond : le motif dit COMBIEN à chaque filtre et les textes LUS", async () => {
    const a = sektion("€", true, [{ wert: "x", text: "Autre" }]);
    const b = sektion("📋", true, [{ wert: "y", text: "Encore" }]);
    const { page } = atelier([a.s, b.s]);
    const r = await waehlen(page, null,
      { innerhalb: { sel: "section.sec", hat: ".ln-panel", textSel: ".sec-n", text: "🎯" }, index: 0 }, "x");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/2 candidat\(s\), 2 après le contenu/);
    expect(r.grund).toMatch(/"€"/);
    expect(r.grund).toMatch(/"📋"/);
  });

  test("témoin NÉGATIF — la section est là mais sans le contenu demandé : le compte le DIT", async () => {
    const b = sektion("🎯", false, []);
    const { page } = atelier([b.s]);
    const r = await waehlen(page, null,
      { innerhalb: { sel: "section.sec", hat: ".ln-panel", textSel: ".sec-n", text: "🎯" }, index: 0 }, "x");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/1 candidat\(s\), 0 après le contenu/);
  });
});

// ------------------------------------------------------------
//  ⑩ LE MOIS, QUAND SA VALEUR N'EST PLUS LISIBLE.
//
//  C'est la seconde recette que le 08.10 au soir a vue tomber
//  (`vt2609-buero-monat`). Le sélecteur de mois du Nachweis porte
//  `value="2026-09"` et un libellé TRADUIT. La valeur n'est plus dans le DOM,
//  mais le libellé est CALCULÉ, et la formule vit chez son producteur
//  (src/lib/dates.js l.199) : il se recalcule, pour les six langues, et se
//  cherche en ÉGALITÉ. Aucune devinette.
// ------------------------------------------------------------
describe("⑩ un mois se retrouve par son libellé recalculé, dans les six langues de la maison", () => {
  const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

  test("témoin POSITIF — les six locales sont CELLES de l'app, lues chez elle et non recopiées de mémoire", () => {
    // La liste vit à deux endroits ([[un-plafond-vit-a-deux-endroits]]) : le
    // banc les met face à face, pour qu'une septième langue ajoutée à l'app
    // sans l'être ici rougisse ICI, le jour même.
    const src = readFileSync(join(RACINE, "src", "i18n.js"), "utf8");
    const m = src.match(/const LOCALES=\{([^}]+)\}/);
    expect(m, "src/i18n.js doit porter sa table LOCALES").toBeTruthy();
    const ausApp = m[1].split(",").map((x) => x.split(":")[1].replace(/["']/g, "").trim()).filter(Boolean);
    expect([...JOSAN_LOCALES].sort()).toEqual([...ausApp].sort());
  });

  test("témoin POSITIF — « 2026-09 » rend l'allemand, le français, le turc, le polonais et le roumain", () => {
    const mk = monatMarken("2026-09");
    expect(mk).toContain("September 2026");
    expect(mk).toContain("septembre 2026");
    expect(mk.length).toBeGreaterThanOrEqual(5);
    // L'anglais rend le MÊME texte que l'allemand : une écriture ne se répète
    // pas dans la liste, sinon le motif d'un refus les compterait deux fois.
    expect(new Set(mk).size).toBe(mk.length);
  });

  test("témoin NÉGATIF — ce qui n'est pas un mois ne rend AUCUNE écriture, et non une liste vide par hasard", () => {
    for (const faux of ["", null, undefined, "2026", "2026-13", "2026-00", "septembre"]) {
      expect(monatMarken(faux)).toEqual([]);
    }
  });

  test("témoin POSITIF — sur une JosanWahl, le mois se choisit par son libellé, et la MARQUE dit en quelle langue", async () => {
    const h = hauswahl({ anker: "nachweis.monat", optionen: [
      { wert: "2026-08", text: "August 2026" },
      { wert: "2026-09", text: "September 2026" },
    ] });
    const { page } = atelier([h.hülle]);
    const r = await monatSetzen(page, null, "nachweis.monat", "2026-09");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("hauswahl");
    expect(r.text).toBe("September 2026");
    expect(r.marke).toBe("September 2026");
    expect(h.spanne.textContent).toBe("September 2026");
  });

  test("témoin POSITIF — un écran rendu en TURC se laisse lire aussi", async () => {
    const h = hauswahl({ anker: "nachweis.monat", optionen: [
      { wert: "2026-08", text: "Ağustos 2026" },
      { wert: "2026-09", text: "Eylül 2026" },
    ] });
    const { page } = atelier([h.hülle]);
    const r = await monatSetzen(page, null, "nachweis.monat", "2026-09");
    expect(r.ok).toBe(true);
    expect(r.marke).toBe("Eylül 2026");
    expect(h.spanne.textContent).toBe("Eylül 2026");
  });

  test("témoin POSITIF — sur un <select> natif, c'est la VALEUR qui sert, et la marque le dit", async () => {
    const sel = nativSelect({ anker: "nachweis.monat", optionen: [
      { wert: "2026-08", text: "August 2026" },
      { wert: "2026-09", text: "September 2026" },
    ] });
    const { page } = atelier([sel]);
    const r = await monatSetzen(page, null, "nachweis.monat", "2026-09");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("nativ");
    expect(r.marke).toBe("wert");
    expect(sel.value).toBe("2026-09");
  });

  test("témoin NÉGATIF — un mois absent de la liste dit les écritures CHERCHÉES et les libellés LUS", async () => {
    const h = hauswahl({ anker: "nachweis.monat", optionen: [{ wert: "2026-08", text: "August 2026" }] });
    const { page } = atelier([h.hülle]);
    const r = await monatSetzen(page, null, "nachweis.monat", "2026-09");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/September 2026/);
    expect(r.grund).toMatch(/septembre 2026/);
    expect(r.grund).toMatch(/August 2026/);
    expect(h.spanne.textContent).toBe("— wählen —");
  });

  test("témoin NÉGATIF — un mois de la MAUVAISE ANNÉE n'est pas pris pour le bon", async () => {
    const h = hauswahl({ anker: "nachweis.monat", optionen: [
      { wert: "2025-09", text: "September 2025" },
      { wert: "2027-09", text: "September 2027" },
    ] });
    const { page } = atelier([h.hülle]);
    const r = await monatSetzen(page, null, "nachweis.monat", "2026-09");
    expect(r.ok).toBe(false);
    expect(h.spanne.textContent).toBe("— wählen —");
  });

  test("témoin NÉGATIF — une clef qui n'est pas un mois est refusée AVANT de toucher l'écran", async () => {
    const h = hauswahl({ anker: "nachweis.monat", optionen: [{ wert: "2026-09", text: "September 2026" }] });
    const { page } = atelier([h.hülle]);
    const r = await monatSetzen(page, null, "nachweis.monat", "2026-13");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/n'est pas un mois de la forme AAAA-MM/);
    expect(h.knopf.getroffen).not.toContain("click");
  });
});

// ------------------------------------------------------------
//  ⑦ LIRE LES OPTIONS SANS CHANGER LE MONDE.
// ------------------------------------------------------------
describe("⑦ `wahlOptionenLesen` remet la feuille comme elle l'a trouvée", () => {
  test("témoin POSITIF — hauswahl : les options sont rendues, la feuille est refermée, `wert` reste null", async () => {
    const h = hauswahl({ anker: "funktionsliste.funktion", optionen: BAUSTELLEN });
    const { page, document: dok } = atelier([h.hülle]);
    const r = await wahlOptionenLesen(page, "funktionsliste.funktion");
    expect(r.ok).toBe(true);
    expect(r.art).toBe("hauswahl");
    expect(r.optionen.map((o) => o.text)).toEqual(BAUSTELLEN.map((o) => o.text));
    expect(r.optionen.every((o) => o.wert === null)).toBe(true);
    expect(r.optionen[3].gesperrt).toBe(true);
    expect(dok.querySelector(".jw-blatt")).toBe(null);
    // Rien n'a été choisi : lire n'est pas choisir.
    expect(h.spanne.textContent).toBe("— wählen —");
  });

  test("témoin POSITIF — natif : les options portent leur VALEUR, puisqu'elle est là", async () => {
    const { page } = atelier([nativSelect({ anker: "kst-periode", optionen: BAUSTELLEN })]);
    const r = await wahlOptionenLesen(page, "kst-periode");
    expect(r.ok).toBe(true);
    expect(r.optionen.map((o) => o.wert)).toEqual(["", "B01", "B04", "B09"]);
  });

  test("témoin NÉGATIF — une liste désactivée refuse de s'ouvrir et dit son title", async () => {
    const h = hauswahl({ anker: "pruef-status", optionen: BAUSTELLEN, disabled: true });
    h.knopf.attrs.title = "Gesperrt";
    const { page } = atelier([h.hülle]);
    const r = await wahlOptionenLesen(page, "pruef-status");
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/désactivé/);
    expect(r.grund).toMatch(/Gesperrt/);
  });
});
