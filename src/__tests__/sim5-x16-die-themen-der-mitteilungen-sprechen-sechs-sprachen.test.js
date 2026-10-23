// ============================================================
//  SIM5 · ABW-X16-LANG-01/04/07/10/13 — LES THÈMES DE L'ÉCRAN MSGS
//  SE DISENT DANS LA LANGUE DE CELUI QUI LIT.
//
//  MESURÉ À L'ÉCRAN DU STAGING par la ligne S5 le 21.10.2026
//  (`RUN/ist/formes-X16.json`, niveau `BROWSER_STAGING`, 1440 px et
//  375 px, cinq langues, sous `p-rolle-unterkunft` et
//  `p-rolle-fahrgemeinschaft`). La recette : choisir une langue dans le
//  sélecteur de la barre du haut, attendre que `documentElement.lang`
//  suive, relever l'`innerText` de `<main>`, et comparer au même relevé
//  en allemand. Les lignes IDENTIQUES sont restées allemandes.
//
//  « Allgemein » et « Problem » sont de celles-là, sur l'écran `msgs`,
//  aux DEUX largeurs et dans les CINQ langues — alors que le
//  dictionnaire de la maison porte les deux mots depuis longtemps
//  (`i18n.js`, « Allgemein » :177 fr, :662 en, :1110 tr, :1472 pl,
//  :1834 ro). Le travail de traduction était fait ; il n'arrivait pas à
//  l'écran.
//
//  LA CAUSE, LOCALISÉE À LA LIGNE PRÈS par O7 puis relue ici : la table
//  `TOPICS` (`src/lib/roles.js:1007`) porte des clefs ALLEMANDES, ce qui
//  est sa forme normale — une clef de dictionnaire est allemande dans
//  cette maison. Ce qui manquait est **l'appel au traducteur au moment
//  de peindre**, à huit endroits de `src/legacy/App.jsx`, des deux côtés
//  du fil (Dispo et Mitarbeiter). Et l'idiome juste existait DÉJÀ dans
//  le même fichier, douze lignes plus haut : `tt(TOPICS[topic])`.
//
//  ─────────────────────────────────────────────────────────────
//  CE QUE CE BANC NE DEMANDE PAS, ET POURQUOI — deux endroits du même
//  fichier écrivent `thema:TOPICS[topic]` dans la CHARGE d'un avis
//  (`mitteilungNotif`). Ils restent en allemand À DESSEIN : cette
//  valeur-là est STOCKÉE et relue plus tard, peut-être par quelqu'un
//  d'autre, peut-être dans une autre langue. La traduire au moment
//  d'ÉCRIRE figerait la langue de l'expéditeur dans la cloche du
//  destinataire — le défaut inverse de celui-ci. Une clef voyage ; un
//  texte traduit ne voyage pas. C'est au LECTEUR de l'avis d'appeler
//  `tt()`, et ce lecteur vit dans `src/modules/notifications`, qui n'est
//  pas à O1. Ce banc garde donc ces deux endroits ALLEMANDS.
//  ─────────────────────────────────────────────────────────────
//
//  LES DEUX INVITES, ET CE QUI EST MESURE CONTRE CE QUI EST JUGÉ. La
//  mesure a relevé l'`innerText` : elle a donc vu les pastilles et les
//  options, pas les `placeholder` des deux champs de saisie. Mais ces
//  deux invites peignent `TOPICS` brut dans une phrase elle-même
//  allemande, et les y laisser aurait rendu « Mitteilung (Général) an
//  den Mitarbeiter … » — à moitié traduit, ce qui est pire que
//  l'allemand entier. Les deux invites passent donc par le dictionnaire
//  en ENTIER. C'est un jugement de cette ligne, pas un fait d'écran, et
//  il est écrit comme tel dans `fix/ABW-X16-LANG-01-04-07-10-13.md`.
//
//  ⚠ LE THÈME N'ENTRE PAS DANS LA CLEF. Six thèmes feraient six clefs
//  par invite, douze phrases pour deux : le marqueur `{thema}` reste
//  dans la clef, le thème TRADUIT s'y pose après coup. C'est la loi que
//  la maison applique déjà aux nombres (`ttSatz`) et que le banc du
//  changement d'heure garde pour `{stunden}`.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ttFor, setActiveLang } from "../i18n.js";
import { TOPICS } from "../lib/roles.js";
import { INVITE_AN_MITARBEITER, INVITE_AN_DISPOSITION, GESENDET_AN_STELLE, themenSatz }
  from "../modules/schale/mitteilung-themen.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(ICI, "..", "legacy", "App.jsx"), "utf8");

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/**
 * LES IDENTITÉS NOMMÉES, ET POURQUOI ELLES NE SONT PAS DES TROUS.
 *
 * Un thème dont `ttFor` rend le mot allemand tel quel est, en général, un
 * thème que l'écran affichera en allemand. Mais une traduction peut
 * COÏNCIDER avec sa clef, et alors l'identité ne prouve rien : c'est le
 * piège « valeur identique à sa clef comptée comme une retombée en
 * allemand », qui a déjà fait accuser onze clefs saines dans cette maison.
 *
 * Chaque cas est donc nommé avec sa RAISON, et la clause ④ bis rougit si
 * la raison se périme — le jour où l'un d'eux recevrait une traduction
 * différente, sa place ici serait un faux vert.
 */
const IDENTIQUES = {
  "pl/Problem": "le polonais dit « problem » : la traduction EST là (i18n.js, bloc pl), elle coïncide",
  "fr/LN": "sigle de la maison, déclaré terme international par i18n.coverage, comme « TÜV »",
  "en/LN": "idem",
  "tr/LN": "idem",
  "pl/LN": "idem",
  "ro/LN": "idem",
};

/** Les deux blocs qui peignent le fil, des deux côtés. `MsgsView` est le
 *  côté Disposition, `MaChat` le côté Mitarbeiter. Découpés à leur
 *  déclaration, jamais à un numéro de ligne : un numéro se périme au
 *  premier commentaire ajouté, une déclaration non. */
function bloc(depart, fin) {
  const a = APP.indexOf(depart);
  expect(a, `le bloc « ${depart} » n'existe plus sous ce nom`).toBeGreaterThan(-1);
  const b = APP.indexOf(fin, a);
  expect(b, `la fin « ${fin} » n'existe plus sous ce nom`).toBeGreaterThan(a);
  return APP.slice(a, b);
}

const COTE_DISPO = bloc("function MsgsView({", "function LNView({");
const COTE_MA = bloc("function MaChat({", "function MaAntraege({");

/** Chaque endroit où `TOPICS[…]` est PEINT — c'est-à-dire posé dans du
 *  JSX (`{TOPICS[`) ou dans un gabarit de chaîne (`${TOPICS[`). La
 *  charge d'un avis (`thema:TOPICS[`) n'est pas peinte : elle est
 *  écrite, et le bandeau du haut de ce fichier dit pourquoi elle reste
 *  allemande. */
function peintures(src) {
  const out = [];
  for (const m of src.matchAll(/([{$]\{?)TOPICS\[/g)) {
    const avant = src.slice(Math.max(0, m.index - 24), m.index);
    out.push({ index: m.index, avant, extrait: src.slice(m.index, m.index + 40) });
  }
  return out;
}

describe("X16-LANG · les six thèmes du fil passent par le dictionnaire", () => {
  it("① côté Disposition : aucun thème n'est peint sans son traducteur", () => {
    const nus = peintures(COTE_DISPO).filter((p) => !/tt\($/.test(p.avant));
    expect(nus.map((p) => p.extrait),
      "un thème peint sans `tt(` s'affiche en allemand quelle que soit la langue choisie").toEqual([]);
  });

  it("② côté Mitarbeiter : aucun thème n'est peint sans son traducteur", () => {
    const nus = peintures(COTE_MA).filter((p) => !/tt\($/.test(p.avant));
    expect(nus.map((p) => p.extrait),
      "le salarié lit en turc, en polonais ou en roumain : la pastille de son propre message aussi").toEqual([]);
  });

  it("③ la charge des avis reste une CLEF allemande — elle voyage, un texte traduit ne voyage pas", () => {
    const charges = [...COTE_DISPO.matchAll(/thema:\s*TOPICS\[/g)];
    expect(charges.length,
      "les deux `mitteilungNotif` doivent toujours écrire la clef, jamais sa traduction").toBe(2);
    expect(COTE_DISPO,
      "traduire au moment d'écrire figerait la langue de l'expéditeur chez le destinataire")
      .not.toMatch(/thema:\s*tt\(TOPICS\[/);
  });

  it("④ et le dictionnaire porte bien les six thèmes dans les cinq langues", () => {
    const manquants = [];
    for (const l of LANGUES) {
      for (const mot of Object.values(TOPICS)) {
        if (ttFor(l, mot) !== mot) continue;
        if (IDENTIQUES[`${l}/${mot}`]) continue;
        manquants.push(`${l}/${mot}`);
      }
    }
    expect(manquants,
      "une clef que `ttFor` rend identique à elle-même, sans raison écrite, est une clef qui s'affiche en allemand")
      .toEqual([]);
  });

  it("④ bis — et les identités nommées le sont encore : une raison périmée ferait un faux vert", () => {
    const perimees = Object.keys(IDENTIQUES).filter((cas) => {
      const [l, mot] = cas.split("/");
      return ttFor(l, mot) !== mot;
    });
    expect(perimees,
      "ce cas a reçu une traduction depuis : sa place dans la liste des identités est à rendre").toEqual([]);
  });
});

// ------------------------------------------------------------
//  LES DEUX INVITES DE SAISIE — la phrase entière, le thème interpolé.
// ------------------------------------------------------------
const INVITE_MA = INVITE_AN_MITARBEITER;
const INVITE_DISPO = INVITE_AN_DISPOSITION;

describe("X16-LANG · les trois phrases qui portent un thème se disent en entier", () => {
  it("⑤ App.jsx ne compose plus ces phrases lui-même : il appelle la coque", () => {
    expect(COTE_DISPO, "l'invite du champ côté Disposition passe par `themenSatz`")
      .toContain("themenSatz(INVITE_AN_MITARBEITER,TOPICS[topic])");
    expect(COTE_MA, "l'invite du champ côté Mitarbeiter passe par `themenSatz`")
      .toContain("themenSatz(INVITE_AN_DISPOSITION,TOPICS[dtopic])");
    expect(COTE_MA, "et la confirmation d'envoi aussi — un toast se lit, lui aussi")
      .toContain("themenSatz(GESENDET_AN_STELLE,TOPICS[dtopic])");
    // Et plus aucune des trois phrases n'est écrite en dur dans le fil.
    for (const bout of ["an den Mitarbeiter …`", "an die Disposition …`", "die zuständige Stelle sieht es sofort`"]) {
      expect(APP, `« ${bout} » est resté un gabarit allemand dans App.jsx`).not.toContain(bout);
    }
  });

  it("⑥ le thème n'entre pas dans la clef : un marqueur, et six thèmes pour une phrase", () => {
    for (const clef of [INVITE_MA, INVITE_DISPO, GESENDET_AN_STELLE]) {
      expect(clef, "le marqueur, une fois et une seule").toContain("{thema}");
      for (const mot of Object.values(TOPICS)) {
        expect(clef.includes(`(${mot})`),
          `« ${mot} » figé dans la clef ferait six phrases pour une`).toBe(false);
      }
    }
  });

  it("⑦ les cinq langues rendent les trois phrases, marqueur intact", () => {
    const muettes = [];
    for (const l of LANGUES) {
      for (const clef of [INVITE_MA, INVITE_DISPO, GESENDET_AN_STELLE]) {
        const dit = ttFor(l, clef);
        if (dit === clef) muettes.push(`${l} : rendue telle quelle`);
        else if (!dit.includes("{thema}")) muettes.push(`${l} : « ${dit} » a perdu son marqueur`);
      }
    }
    expect(muettes,
      "une invite sans marqueur perdrait le thème ; une invite non traduite reste allemande").toEqual([]);
  });

  // ------------------------------------------------------------
  //  ⑧ LA SEULE CLAUSE QUI MESURE CE QUE L'ÉCRAN DIRA VRAIMENT.
  //  Les sept précédentes lisent la source et le dictionnaire ; celle-ci
  //  fait tourner `themenSatz` dans chaque langue et relit la phrase
  //  entière — marqueur rempli, thème traduit lui aussi. C'est le pas qui
  //  attrape la demi-traduction : « Message (Allgemein) au collaborateur »
  //  passerait les clauses ⑤ à ⑦ et échouerait ici.
  // ------------------------------------------------------------
  it("⑧ et la phrase rendue est entière : plus un mot d'allemand, thème compris", () => {
    const restes = [];
    try {
      for (const l of LANGUES) {
        setActiveLang(l);
        for (const clef of [INVITE_MA, INVITE_DISPO, GESENDET_AN_STELLE]) {
          const dit = themenSatz(clef, TOPICS.allgemein);
          if (dit.includes("{thema}")) restes.push(`${l} : marqueur non rempli — « ${dit} »`);
          if (dit.includes("Allgemein")) restes.push(`${l} : le thème est resté allemand — « ${dit} »`);
          if (dit === clef.replace("{thema}", "Allgemein")) restes.push(`${l} : phrase entièrement allemande`);
        }
      }
    } finally { setActiveLang("de"); }
    expect(restes, "une phrase à moitié traduite a l'air finie : c'est pire que l'allemand entier")
      .toEqual([]);
  });

  it("⑨ et en allemand, rien ne bouge : la clef EST le texte", () => {
    setActiveLang("de");
    expect(themenSatz(INVITE_MA, TOPICS.problem)).toBe("Mitteilung (Problem) an den Mitarbeiter …");
    expect(themenSatz(GESENDET_AN_STELLE, TOPICS.lohn))
      .toBe("Gesendet (Lohn) — die zuständige Stelle sieht es sofort");
  });
});
