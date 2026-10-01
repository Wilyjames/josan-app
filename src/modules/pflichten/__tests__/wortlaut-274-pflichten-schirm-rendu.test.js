// ============================================================
//  RENDU · Wortlaut 274 — LA LIGNE « DECKUNG » DANS L'ÉCRAN DE LA VERWALTUNG.
//
//  Ce banc REND la lecture hors ligne (`react-dom/server`) et lit ce qu'elle a
//  peint : ses six ancres fixes, ses lignes, ses limites nommées, son geste
//  gardé (S38), et les six langues. Il croise les deux sens, comme le banc des
//  ancres de la phase C : toute ancre déclarée est peinte, toute ancre peinte
//  est déclarée. Et il PINCE la ligne dans la SOURCE de l'hôte
//  (`VerwaltungBereich.jsx`) : un composant qui n'est monté nulle part ne
//  mérite pas une entrée au registre des écrans.
//
//  CE QU'IL NE PROUVE PAS, ET QUI RESTE DÛ À UNE RECETTE. Un banc n'est pas un
//  navigateur : `renderToStaticMarkup` ne clique sur rien et ne pose aucun
//  pixel. Que le formulaire s'ouvre vraiment sur le bon type au clic, que la
//  pastille soit lisible à 375 px, cela se voit à l'écran.
//
//  LES MONDES SONT INVENTÉS : « Anna Muster », « Bahnarzt Beispiel ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PflichtenDeckung from "../components/PflichtenDeckung.jsx";
import { PFLICHTEN_ANKER, PFLICHTEN_ZEILE_ANKER, PFLICHTEN_GESTE_ANKER,
  PFLICHTEN_WIRT_ANKER } from "../anker.js";
import { setActiveLang } from "../../../i18n.js";
import { DECKUNG_SATZ, DECKUNG } from "../../../lib/pflichten/index.js";

const JETZT = new Date("2026-10-01T08:00:00");
const PERSON = { art: "person", id: "ma-muster", name: "Anna Muster" };
const TYP = { id: "typ-muster", name: "Bahnarzt Beispiel", kategorie: "medizinisch",
  pflicht: true };

afterEach(() => { setActiveLang("de"); });

const peindre = (props) => renderToStaticMarkup(createElement(PflichtenDeckung, {
  objekt: PERSON, jetzt: JETZT, ...props }));

/** Un monde mesuré : un type Pflicht, aucune pièce. */
const MESURE = {
  quellen: { dokumentTypen: [TYP], maDokumente: [], funktionen: [] },
  nachweiseFuer: () => [],
};

const ancresPeintes = (html) => [...html.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);

describe("① les ancres, dans les deux sens", () => {
  it("les six ancres fixes sont peintes — chacune dans le monde qui la porte", () => {
    // UNE SEULE SCÈNE NE SUFFIT PAS. `pflichten.nicht-gemessen` ne naît que
    // d'un monde muet, et `pflichten.grenzen` que d'un monde qui A des limites :
    // les chercher toutes dans la même scène aurait obligé à retirer une entrée
    // du registre, c'est-à-dire à promettre une prise de moins.
    const peintes = new Set([
      ...ancresPeintes(peindre({ ...MESURE, onNachweisAnlegen: () => {} })),
      ...ancresPeintes(peindre({})),
      ...ancresPeintes(peindre({ taetigkeit: "150 SA", quellen: { qualis: [] },
        nachweiseFuer: () => [] })),
    ]);
    for (const a of PFLICHTEN_ANKER) {
      expect(peintes.has(a), `l'ancre ${a} est déclarée et jamais peinte`).toBe(true);
    }
  });

  it("aucune ancre peinte n'échappe à la déclaration", () => {
    const html = peindre({ ...MESURE, onNachweisAnlegen: () => {} })
      + peindre({});
    const connues = new Set(PFLICHTEN_ANKER);
    for (const a of ancresPeintes(html)) {
      if (a.startsWith(PFLICHTEN_ZEILE_ANKER) || a.startsWith(PFLICHTEN_GESTE_ANKER)) continue;
      expect(connues.has(a), `l'ancre ${a} est peinte sans être déclarée`).toBe(true);
    }
  });

  it("les ancres indexées naissent avec leur ligne, et avec son geste", () => {
    const html = peindre({ ...MESURE, onNachweisAnlegen: () => {} });
    expect(html).toContain('data-anker="' + PFLICHTEN_ZEILE_ANKER + '0"');
    expect(html).toContain('data-anker="' + PFLICHTEN_GESTE_ANKER + '0"');
  });

  it("LA COPIE DU PRÉFIXE EST GARDÉE : la source et la constante disent le même mot", () => {
    // Le composant écrit le préfixe EN CLAIR, parce que le juge du registre
    // (`schirme-nach-abbildung`) le cherche dans le fichier de l'écran et ne
    // suit pas une constante importée. Deux copies divergeraient en silence ;
    // ce cas-ci est le seul endroit où elles se rencontrent.
    const src = fs.readFileSync(path.resolve(process.cwd(), "src", "modules", "pflichten",
      "components", "PflichtenDeckung.jsx"), "utf8");
    for (const p of [PFLICHTEN_ZEILE_ANKER, PFLICHTEN_GESTE_ANKER]) {
      expect(src, `le préfixe ${p} n'est pas écrit en clair dans l'écran`)
        .toContain(`data-anker={"${p}" + i}`);
    }
    // Et l'ancre de la porte est posée par l'HÔTE, jamais par cette lecture.
    expect(src, "la lecture pose l'ancre de sa propre porte")
      .not.toContain(PFLICHTEN_WIRT_ANKER);
    expect(PFLICHTEN_ANKER, "l'ancre de porte ne doit pas être aussi une ancre d'écran")
      .not.toContain(PFLICHTEN_WIRT_ANKER);
    const hote = fs.readFileSync(path.resolve(process.cwd(), "src", "modules", "verwaltung",
      "components", "VerwaltungBereich.jsx"), "utf8");
    expect(hote).toContain(`data-anker="${PFLICHTEN_WIRT_ANKER}"`);
  });
});

describe("② les trois états se voient, et un tableau vide ne se lit pas « rien à faire »", () => {
  it("sans aucune source, la liste disparaît et une ligne DIT qu'on n'a pas mesuré", () => {
    const html = peindre({});
    expect(html).toContain("pflichten.nicht-gemessen");
    expect(html).not.toContain(PFLICHTEN_ZEILE_ANKER + "0");
    // La pastille de tête est BLEUE : ni verte (faux vert) ni rouge (reproche).
    expect(html).toMatch(/kf-chip blau/);
  });

  it("une obligation manquante porte sa pastille ROUGE et la phrase du §5", () => {
    const html = peindre(MESURE);
    expect(html).toContain("kf-item rot");
    expect(html).toContain(DECKUNG_SATZ[DECKUNG.FEHLT]);
    expect(html).toContain("Bahnarzt Beispiel");
  });

  it("TÉMOIN POSITIF : une obligation couverte porte sa pastille VERTE", () => {
    const html = peindre({
      quellen: { dokumentTypen: [TYP],
        maDokumente: [{ id: "d1", typId: TYP.id, ablaufAm: "2027-06-30",
          pruefung: { status: "geprueft" } }], funktionen: [] },
      nachweiseFuer: () => [{ id: "d1", typId: TYP.id, gueltigBis: "2027-06-30",
        pruefung: "geprueft" }],
    });
    expect(html).toContain("kf-item gruen");
    expect(html).toContain(DECKUNG_SATZ[DECKUNG.GEDECKT]);
  });

  it("le score montre son périmètre, ses inconnues et ses blocages — aucun pourcentage", () => {
    const html = peindre(MESURE);
    expect(html).toContain("Umfang");
    // Le piège qu'on ferme : un taux affiché à l'écran mêlerait les inconnues
    // aux faits. Aucun pourcentage n'est peint.
    expect(html).not.toMatch(/\d+\s?%/);
  });
});

describe("③ une limite est lisible, jamais un faux zéro (§15 critère 6)", () => {
  it("l'absence de catalogue des Unterweisungen est PEINTE comme une limite", () => {
    const html = peindre({
      quellen: { unterweisungen: [{ id: "u1", titel: "Unterweisung Beispiel",
        ablaufAm: "2026-10-20" }] },
      nachweiseFuer: () => [],
    });
    expect(html).toContain("pflichten.grenzen");
    expect(html).toContain("Kein Katalog der verpflichtenden Unterweisungen");
  });

  it("les décisions du §16 sont peintes À PART : une autorité non nommée n'est pas une faute", () => {
    const html = peindre({ taetigkeit: "150 SA",
      quellen: { qualis: [] }, nachweiseFuer: () => [] });
    expect(html).toContain("pflichten.offen");
    expect(html).toContain("Noch zu entscheiden");
  });
});

describe("④ aucun bouton sans effet mesurable (S38)", () => {
  it("sans geste fourni par l'hôte, AUCUN bouton n'est peint", () => {
    const html = peindre(MESURE);
    expect(html).not.toContain("<button");
    expect(html).not.toContain(PFLICHTEN_GESTE_ANKER);
  });

  it("avec le geste, le bouton est peint — et seulement sur ce qui n'est pas couvert", () => {
    expect(peindre({ ...MESURE, onNachweisAnlegen: () => {} })).toContain("<button");
    const couvert = peindre({
      quellen: { dokumentTypen: [TYP],
        maDokumente: [{ id: "d1", typId: TYP.id, ablaufAm: "2027-06-30",
          pruefung: { status: "geprueft" } }], funktionen: [] },
      nachweiseFuer: () => [{ id: "d1", typId: TYP.id, gueltigBis: "2027-06-30",
        pruefung: "geprueft" }],
      onNachweisAnlegen: () => {},
    });
    expect(couvert, "un bouton posé sur une obligation déjà couverte n'a rien à faire")
      .not.toContain("<button");
  });
});

describe("⑤ les six langues", () => {
  const LANGUES = ["de", "fr", "en", "tr", "pl", "ro"];

  it("la phrase du résultat change avec la langue, et l'allemand reste la source", () => {
    const vus = new Map();
    for (const l of LANGUES) {
      setActiveLang(l);
      vus.set(l, peindre(MESURE));
    }
    expect(vus.get("de")).toContain(DECKUNG_SATZ[DECKUNG.FEHLT]);
    for (const l of LANGUES.slice(1)) {
      expect(vus.get(l), `${l} affiche encore la phrase allemande`)
        .not.toContain(DECKUNG_SATZ[DECKUNG.FEHLT]);
      // Le nom du type, lui, reste tel quel : c'est une donnée, pas un mot.
      expect(vus.get(l)).toContain("Bahnarzt Beispiel");
    }
    expect(vus.get("fr")).toContain("Manquant");
  });
});

describe("⑥ l'hôte monte vraiment cette lecture", () => {
  const hote = path.resolve(process.cwd(), "src", "modules", "verwaltung",
    "components", "VerwaltungBereich.jsx");

  it("`VerwaltungBereich.jsx` importe et rend `PflichtenDeckung`", () => {
    const src = fs.readFileSync(hote, "utf8");
    expect(src).toContain("PflichtenDeckung");
    expect(src, "le composant est importé sans être rendu").toContain("<PflichtenDeckung");
    // Et il reçoit ses quatre entrées : sans `nachweiseFuer`, la lecture rendrait
    // « nicht bewertet » partout et serait verte pour la pire des raisons.
    expect(src).toContain("nachweiseFuer={nachweiseFuer}");
    expect(src).toContain("quellen={pflichtQuellen}");
    expect(src).toContain("onNachweisAnlegen=");
  });

  it("AUCUN écran neuf : la lecture n'ouvre ni onglet ni vue", () => {
    const src = fs.readFileSync(
      path.resolve(process.cwd(), "src", "modules", "pflichten", "index.js"), "utf8");
    // Le module ne publie qu'un composant et ses ancres. Un repository, un hook
    // ou une vue ici seraient le début d'un écran à part.
    expect(src).not.toContain("Repository");
    expect(src).not.toContain("use");
  });
});
