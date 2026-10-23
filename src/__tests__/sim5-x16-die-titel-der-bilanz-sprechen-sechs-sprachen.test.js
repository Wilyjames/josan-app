// ============================================================
//  SIM5 · ABW-X16-LANG-02/05/08/11/14 et -03/06/09/12/15 (part O1) —
//  LES TITRES DE LA BILANZ ET DU MOIS, ET LA PHRASE QUI PORTE UN NOMBRE.
//
//  MESURÉ À L'ÉCRAN DU STAGING par S5 le 21.10.2026
//  (`ist/formes-X16.json`, `BROWSER_STAGING`, 1440 px et 375 px, six
//  langues). Relevés parmi les libellés restés allemands :
//  « STUNDEN PRO FUNKTION », « MITARBEITER DER WOCHE (ABGERECHNET ALS) »,
//  « ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS) », « DOPPELSCHICHTEN
//  (GEMELDET ALS) » (écran bilanz), « FUNKTIONEN » et « STATUS » (écran
//  monat) ; et, dans la famille des phrases à nombre,
//  « MITARBEITER (#) — STUNDEN & VERDIENST » (monat).
//
//  ⚠ LA LISTE DE LA MESURE EST UN MINORANT, ET ELLE LE DIT : l'écart
//  turc compte `nb_total: 22` et n'en montre que quinze. Les titres de la
//  même section, du même écran, écrits de la même façon, sont donc traités
//  comme la famille qu'ils sont — pas un par un, au gré de ce que la
//  troncature a laissé voir. C'est la règle « un compte de rouges est un
//  minorant ».
//
//  LA CAUSE N'EST PAS DANS LE CODE DE L'ÉCRAN. `Sec` (`App.jsx`) passe
//  DÉJÀ son titre et son sous-titre au traducteur. Ce qui manquait, ce
//  sont les ENTRÉES du dictionnaire en turc, polonais et roumain — le
//  français et l'anglais les avaient. Une clef absente se rend telle
//  quelle : l'écran parlait donc allemand sans que rien n'ait l'air cassé.
//
//  ─────────────────────────────────────────────────────────────
//  CE QUI N'EST PAS UN DÉFAUT, ET QUE CE BANC GARDE — les deux pièges de
//  cette mesure, nommés pour qu'ils ne reprennent personne :
//
//  ① « BÜP », « HELFER », « # HELFER », « # BÜP » SONT DES CODES DE LA
//     MAISON, pas des libellés. `FUNKTIONEN` (`lib/funktionen.js`) vaut
//     « 100 SI », « 200 HELFER », « 325 BÜP » : un code, un sigle. Le
//     relevé masque les nombres par « # » pour reconnaître les gabarits —
//     et ce masque a transformé le CODE 200 en « # », faisant passer un
//     sigle pour une phrase qui porte un nombre. Traduire « BÜP » casserait
//     l'empreinte des fonctions, et cette maison l'a déjà payé une fois
//     (clause 553, les confirmations qui se relisaient « geändert »). Les
//     codes restent.
//
//  ② « TEAM » en anglais, « Showroom » en français et en anglais, « STATUS »
//     en anglais : le dictionnaire n'a pas d'entrée, et il n'en a pas
//     besoin — le mot allemand EST le mot de la langue. Une entrée
//     identique n'ajouterait rien à l'écran. Les quatre langues qui, elles,
//     ont besoin d'un mot différent sont gardées clause par clause.
//  ─────────────────────────────────────────────────────────────
//
//  ⚠ LE NOMBRE N'ENTRE PAS DANS LA CLEF. « MITARBEITER (5) … » et
//  « MITARBEITER (12) … » sont la MÊME phrase : le gabarit est nu
//  (`MITARBEITER ({0}) …`), et `ttSatz` masque, traduit, puis remet le
//  nombre. C'est la loi de la maison (`lib/assistent/formulierung.js`,
//  `lib/lnw.js`), et `Sec` l'applique désormais à son titre comme à son
//  sous-titre.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ttFor, ttSatzFor } from "../i18n.js";
import { FUNKTIONEN } from "../lib/funktionen.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(ICI, "..", "legacy", "App.jsx"), "utf8");

/** Les titres de la bilanz, dans l'ordre où l'écran les pose. */
const BILANZ = [
  "WOCHENÜBERSICHT",
  "STUNDEN PRO FUNKTION",
  "MITARBEITER DER WOCHE (ABGERECHNET ALS)",
  "ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)",
  "MATERIAL IM EINSATZ",
  "OHNE LEISTUNGSNACHWEIS (LN)",
  "OHNE RECHNUNGSFREIGABE (RE)",
  "DOPPELSCHICHTEN (GEMELDET ALS)",
];
/** Les quatre KPI de la première section, relevés dans le même balayage. */
const KPI = ["Baustellen-Tage", "Doppel (Gemeldet)"];
/** Et les titres du mois. */
const MONAT = ["FUNKTIONEN", "TOP BAUSTELLEN", "STATUS"];

/** Les langues qui ont besoin d'un mot DIFFÉRENT de l'allemand pour ces
 *  titres-là. Le français et l'anglais les portaient déjà ; le trou mesuré
 *  était turc, polonais et roumain. */
const DREI = ["tr", "pl", "ro"];
const CINQ = ["fr", "en", "tr", "pl", "ro"];

describe("X16-LANG · les titres de la bilanz et du mois se disent en turc, polonais et roumain", () => {
  it("① les huit titres de la bilanz", () => {
    const muets = [];
    for (const l of DREI) for (const t of BILANZ) if (ttFor(l, t) === t) muets.push(`${l} : ${t}`);
    expect(muets, "un titre que le dictionnaire ne porte pas se rend tel quel, donc en allemand").toEqual([]);
  });

  it("② les deux KPI de la première section", () => {
    const muets = [];
    for (const l of DREI) for (const t of KPI) if (ttFor(l, t) === t) muets.push(`${l} : ${t}`);
    expect(muets, "un chiffre sans son étiquette ne dit rien").toEqual([]);
  });

  it("③ les trois titres de l'écran du mois", () => {
    const muets = [];
    for (const l of DREI) for (const t of MONAT) if (ttFor(l, t) === t) muets.push(`${l} : ${t}`);
    expect(muets, "mesurés sur l'écran monat, aux deux largeurs").toEqual([]);
  });
});

// ------------------------------------------------------------
//  LA PHRASE QUI PORTE UN NOMBRE, ET LE SOUS-TITRE QUI EN PORTE UN AUSSI.
// ------------------------------------------------------------
const TITRE_MA = "MITARBEITER ({0}) — STUNDEN & VERDIENST";
const SOUS_TITRE_BILANZ =
  'Name = Spalte "Abgerechnet als" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle ({0}) läuft über "Gemeldet als".';

describe("X16-LANG · le nombre sort de la clef, et la phrase se traduit nue", () => {
  it("④ `Sec` passe son titre ET son sous-titre par `ttSatz` — sinon le gabarit n'est jamais cherché", () => {
    const sec = APP.slice(APP.indexOf("function Sec({"), APP.indexOf("function StammTextFeld("));
    expect(sec, "le titre d'une section peut porter un nombre (« MITARBEITER (5) … »)").toContain("ttSatz(t)");
    expect(sec, "le sous-titre de la bilanz en porte un aussi (« … Tabelle (09) … »)").toContain("ttSatz(sub)");
  });

  it("⑤ les cinq langues rendent le titre du mois, la marque intacte", () => {
    const muets = [];
    for (const l of CINQ) {
      const dit = ttSatzFor(l, TITRE_MA);
      if (dit === TITRE_MA) muets.push(`${l} : rendu tel quel`);
      else if (!dit.includes("{0}")) muets.push(`${l} : « ${dit} » a perdu sa marque`);
    }
    expect(muets, "sans la marque, le nombre de collaborateurs disparaîtrait du titre").toEqual([]);
  });

  it("⑥ et le nombre réel y revient, à sa place", () => {
    expect(ttSatzFor("tr", "MITARBEITER (5) — STUNDEN & VERDIENST")).toContain("5");
    expect(ttSatzFor("pl", "MITARBEITER (12) — STUNDEN & VERDIENST")).toContain("12");
    expect(ttSatzFor("ro", "MITARBEITER (12) — STUNDEN & VERDIENST"),
      "une seule marque, remplie une seule fois").not.toContain("{0}");
  });

  it("⑦ le sous-titre de la bilanz, dans les cinq langues", () => {
    const muets = [];
    for (const l of CINQ) {
      const dit = ttSatzFor(l, SOUS_TITRE_BILANZ);
      if (dit === SOUS_TITRE_BILANZ) muets.push(`${l} : rendu tel quel`);
      else if (!dit.includes("{0}")) muets.push(`${l} : « ${dit} » a perdu sa marque`);
    }
    expect(muets, "la phrase qui explique la colonne « Abgerechnet als » est la clef de lecture du tableau")
      .toEqual([]);
  });

  it("⑧ aucun chiffre figé dans les deux clefs : une clef par valeur ferait des phrases jumelles", () => {
    for (const clef of [TITRE_MA, SOUS_TITRE_BILANZ]) {
      for (const l of CINQ) {
        expect(/\d/.test(ttSatzFor(l, clef).replace("{0}", "")),
          `« ${clef.slice(0, 30)}… » porte un chiffre figé en ${l}`).toBe(false);
      }
    }
  });
});

// ------------------------------------------------------------
//  LES DEUX PIÈGES, GARDÉS PAR UNE CLAUSE CHACUN.
// ------------------------------------------------------------
describe("X16-LANG · ce qui n'est PAS un libellé, et qui ne se traduit donc pas", () => {
  it("⑨ « BÜP » et « HELFER » sont des codes de fonction, pas des mots à traduire", () => {
    expect(FUNKTIONEN, "le catalogue des fonctions porte le code AVEC son sigle").toContain("200 HELFER");
    expect(FUNKTIONEN, "idem").toContain("325 BÜP");
    for (const l of CINQ) {
      expect(ttFor(l, "200 HELFER"), `un code traduit en ${l} casserait l'empreinte de la fonction`)
        .toBe("200 HELFER");
      expect(ttFor(l, "325 BÜP"), "idem").toBe("325 BÜP");
    }
  });

  it("⑩ « TEAM », « Showroom », « STATUS » : là où le mot allemand EST le mot de la langue", () => {
    expect(ttFor("en", "TEAM"), "l'anglais dit TEAM").toBe("TEAM");
    expect(ttFor("fr", "Showroom"), "le français dit Showroom").toBe("Showroom");
    expect(ttFor("en", "STATUS"), "l'anglais dit STATUS").toBe("STATUS");
    // Et les langues qui ont besoin d'un autre mot l'ont — c'est ça qui compte.
    expect(ttFor("fr", "TEAM")).not.toBe("TEAM");
    expect(ttFor("tr", "Showroom")).not.toBe("Showroom");
    expect(ttFor("ro", "STATUS")).not.toBe("STATUS");
  });
});
