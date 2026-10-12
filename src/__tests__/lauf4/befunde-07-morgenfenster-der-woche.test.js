// ============================================================
//  LAUF 4 · CONSTAT ⑦ (classe A) — LA SEMAINE D'AUJOURD'HUI N'EXISTE PAS
//  ENCORE AU PETIT MATIN : isoDay ÉCRIT EN LOCAL, revDate RELIT EN UTC.
//
//  LE CONSTAT, tel que la coordination le décrit (BEFUNDE#101, HERITAGE
//  DEF:VT2609#101) : `isoDay` (src/lib/dates.js:15) écrit « AAAA-MM-JJ » avec
//  les accesseurs LOCAUX ; `revDate` (dates.js:59) relit une date seule par
//  `new Date(chaîne)`, et une date seule sans heure est lue en UTC par le
//  langage ; `weekIndexForDate` (src/lib/woche.js:991) compare les deux par
//  `getTime()`. La fenêtre de la semaine est donc décalée vers la fin du
//  décalage horaire du poste, et la semaine d'aujourd'hui n'est pas reconnue.
//
//  CE QUE CE BANC MESURE, et qui PRÉCISE le constat (dit à la coordination,
//  la ligne de BEFUNDE n'est pas retouchée) : l'étendue dépend de ce que
//  l'appelant passe, et il y a deux familles d'appelants.
//    · `today0()` (App.jsx l.1501, 2774, 20928 ; ln/managementRepository
//      l.1145) rend MINUIT LOCAL, la même valeur toute la journée. Le lundi,
//      elle est donc fausse VINGT-QUATRE HEURES, pas deux.
//    · `now` (App.jsx l.6172) n'est faux que du minuit local jusqu'au bord,
//      c'est-à-dire pendant le décalage du poste : deux heures l'été, une
//      l'hiver à Berlin. C'est la fenêtre que le constat nomme.
//  Et le résultat n'est pas toujours −1 : quand la semaine PRÉCÉDENTE est
//  aussi chargée, elle gagne, et l'écran montre la semaine d'avant sans rien
//  dire. Un index faux est plus dangereux qu'un index absent.
//
//  L'HEURE DU BORD N'EST JAMAIS ÉCRITE EN DUR : elle se mesure, et elle est
//  comparée au décalage que le poste déclare (`getTimezoneOffset`) à cet
//  instant-là. Une heure de Berlin en dur est fausse six mois sur douze : ce
//  banc joue donc un lundi d'ÉTÉ et un lundi d'HIVER, et il énonce la loi
//  dans les deux sens, y compris pour un poste à Greenwich où la fenêtre est
//  vide par construction.
//
//  CE BANC JOUE LE CONSTAT, IL NE LE RÉPARE PAS (décision de Wilfrid :
//  après le LAUF 4). Il est donc VERT en prouvant ce que l'app fait
//  AUJOURD'HUI. Le jour où le défaut sera corrigé, ce sont les clauses ②
//  et ③ qui tomberont, et elles disent ce qu'il faudra lire à la place.
//
//  HÉRITAGE : DEF:n251 (« Le Zeitraum pré-rempli commençait un jour trop
//  tôt, fuseau UTC », src/modules/ln/__tests__/n251-…, qui cite déjà
//  dates.js:15) est le même défaut de famille, sur un autre écran. Celui-ci
//  n'est donc pas une surprise, c'est un cousin non traité.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { isoDay, today0 } from "../../lib/dates.js";
import { weekIndexForDate } from "../../lib/woche.js";

// Les deux lundis joués. 2026-10-19 est en heure d'ÉTÉ (le changement tombe
// le 25.10), 2026-12-14 en heure d'HIVER.
const LUNDIS = [
  ["un lundi d'été", [2026, 9, 19]],
  ["un lundi d'hiver", [2026, 11, 14]],
];

/** Le décalage du poste, en minutes, POSITIF à l'est de Greenwich, tel que le
 *  langage le déclare pour cet instant précis (et donc changeant avec
 *  l'heure d'été : rien ici n'est écrit en dur). */
const versatzMinuten = (d) => -d.getTimezoneOffset();

/** Une semaine comme la maison l'écrit par ce chemin : le lundi en date seule,
 *  posée par isoDay depuis une Date locale (c'est la forme du gabarit S29 et
 *  des semis, pas celle de packWeek, qui sérialise un instant). */
const woche = (tag, [j, m, t]) => ({ tag, monday: isoDay(new Date(j, m, t)), blocks: [] });
const lokal = (j, m, t, h = 0, min = 0) => new Date(j, m, t, h, min, 0, 0);

afterEach(() => { vi.useRealTimers(); });
/** Pose l'horloge du poste à une heure LOCALE, et rend ce que l'app lirait. */
function umUhr(j, m, t, h, min) {
  vi.useFakeTimers();
  vi.setSystemTime(lokal(j, m, t, h, min));
  return { jetzt: new Date(), heute0: today0() };
}

describe("LAUF 4 · constat ⑦ ① · la date seule est relue en UTC, pas en local", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : isoDay rend bien le jour local, et sa relecture le place au décalage près`, () => {
      const w = woche("probe", [j, m, t]);
      expect(w.monday).toBe(`${j}-${String(m + 1).padStart(2, "0")}-${String(t).padStart(2, "0")}`);
      const ausUtc = new Date(w.monday);                   // ce que fait revDate
      const versatz = versatzMinuten(lokal(j, m, t));
      // La relecture ne rend PAS minuit local : elle rend minuit UTC, donc
      // minuit local PLUS le décalage du poste. C'est tout le défaut.
      expect(ausUtc.getTime() - lokal(j, m, t).getTime()).toBe(versatz * 60000);
    });
  }
});

describe("LAUF 4 · constat ⑦ ② · le lundi, la semaine d'aujourd'hui n'est pas reconnue", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : à 00:30 locale, l'index de la semaine d'aujourd'hui est −1 (seule elle est chargée)`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const { jetzt, heute0 } = umUhr(j, m, t, 0, 30);
      const versatz = versatzMinuten(jetzt);
      // La loi, dans les deux sens : à l'est de Greenwich la semaine manque,
      // à Greenwich même elle est là. Aucune heure écrite en dur.
      expect(weekIndexForDate(data, jetzt)).toBe(versatz > 30 ? -1 : 0);
      // `today0()` ne dépend pas de l'heure qu'il est : le lundi, il est faux
      // du premier au dernier instant de la journée.
      expect(weekIndexForDate(data, heute0)).toBe(versatz > 0 ? -1 : 0);
    });

    it(`${name} : à 12:00 le même jour, l'index est juste — le témoin contraire`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const { jetzt, heute0 } = umUhr(j, m, t, 12, 0);
      expect(weekIndexForDate(data, jetzt)).toBe(0);
      // …mais `today0()`, lui, est TOUJOURS faux : midi n'y change rien.
      expect(weekIndexForDate(data, heute0)).toBe(versatzMinuten(jetzt) > 0 ? -1 : 0);
    });

    it(`${name} : le MARDI, les deux familles d'appelants sont justes`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const { jetzt, heute0 } = umUhr(j, m, t + 1, 0, 30);
      expect(weekIndexForDate(data, jetzt)).toBe(0);
      expect(weekIndexForDate(data, heute0)).toBe(0);
    });
  }
});

describe("LAUF 4 · constat ⑦ ③ · quand la semaine d'avant est chargée, elle gagne en silence", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : à 00:30 locale, l'écran montre la semaine PRÉCÉDENTE, pas « rien »`, () => {
      const data = { weeks: [woche("vorige", [j, m, t - 7]), woche("heute", [j, m, t])] };
      const { jetzt, heute0 } = umUhr(j, m, t, 0, 30);
      const versatz = versatzMinuten(jetzt);
      // Index 0 = la semaine d'AVANT. Rien ne signale l'erreur : pas de −1,
      // pas de message. C'est la forme la plus dangereuse du défaut.
      expect(weekIndexForDate(data, jetzt)).toBe(versatz > 30 ? 0 : 1);
      expect(weekIndexForDate(data, heute0)).toBe(versatz > 0 ? 0 : 1);
    });
  }
});

describe("LAUF 4 · constat ⑦ ④ · le bord se mesure, et c'est le décalage du poste", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : la minute de bascule vaut exactement le décalage du poste ce jour-là`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const versatz = versatzMinuten(lokal(j, m, t));
      let bascule = null;
      for (let min = 0; min <= 240 && bascule === null; min += 1) {
        vi.useFakeTimers();
        vi.setSystemTime(lokal(j, m, t, 0, min));
        if (weekIndexForDate(data, new Date()) === 0) bascule = min;
        vi.useRealTimers();
      }
      expect(bascule, "la semaine finit par être reconnue dans la journée").not.toBeNull();
      expect(bascule).toBe(Math.max(versatz, 0));
      // Et la fenêtre fausse dure exactement ce décalage : deux heures l'été,
      // une l'hiver à Berlin. Jamais écrit en dur, toujours mesuré.
      expect(bascule / 60).toBe(Math.max(versatz, 0) / 60);
    });
  }

  it("les deux lundis n'ont PAS le même bord : c'est bien le fuseau qui parle", () => {
    const bords = LUNDIS.map(([, [j, m, t]]) => versatzMinuten(lokal(j, m, t)));
    // Sur un poste à l'heure de Berlin : 120 l'été, 60 l'hiver. Sur un poste
    // sans heure d'été, les deux sont égaux, et la clause le dit au lieu de
    // prétendre le contraire.
    expect(bords.every((b) => b >= 0)).toBe(true);
    if (bords[0] !== bords[1]) expect(bords[0]).toBeGreaterThan(bords[1]);
  });
});

describe("LAUF 4 · constat ⑦ ⑤ · le témoin qui nomme le correctif d'après-test", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : la MÊME semaine, son lundi sérialisé en INSTANT, est reconnue à 00:30`, () => {
      // C'est la forme de packWeek (src/lib/woche.js:437) :
      // `revDate(monday).toISOString()`. Elle porte l'heure, donc elle ne se
      // fait pas relire en UTC par défaut, et la fenêtre tombe juste.
      const alsInstant = { tag: "heute", monday: new Date(j, m, t).toISOString(), blocks: [] };
      const { jetzt, heute0 } = umUhr(j, m, t, 0, 30);
      expect(weekIndexForDate({ weeks: [alsInstant] }, jetzt)).toBe(0);
      expect(weekIndexForDate({ weeks: [alsInstant] }, heute0)).toBe(0);
      // Et c'est bien la date SEULE qui ment, pas l'horloge : même instant,
      // même donnée, la seule différence est la forme du lundi.
      const alsTag = { tag: "heute", monday: isoDay(new Date(j, m, t)), blocks: [] };
      expect(weekIndexForDate({ weeks: [alsTag] }, jetzt))
        .toBe(versatzMinuten(jetzt) > 30 ? -1 : 0);
    });
  }
});
