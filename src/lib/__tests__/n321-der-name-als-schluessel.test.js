// ============================================================
//  21.08.2026 · DÉFAUT n°321 — LE NOM COMME CLÉ D'INDEX.
//
//  ORIGINE : RETEST-QUEUE l.190 (`P0`), ouverte en clôturant la l.189. Cette
//  ligne-là demandait de rejouer À L'ÉCRAN, sous un nom divergent, les huit
//  surfaces refermées par le n°320. Six sont revenues vertes. DEUX ONT CÉDÉ —
//  et elles ont mis à nu un défaut que le balayage du n°320 NE POUVAIT PAS
//  VOIR, parce qu'il cherchait des OPÉRATEURS.
//
//  ────────────────────────────────────────────────────────────
//  LE FAIT, MESURÉ EN PRODUCTION AVANT TOUT CORRECTIF
//  ────────────────────────────────────────────────────────────
//  Chunk `index-Chynl7-H.js`, profil Administrator, `T14-MA-B` (id `3r9br6e`).
//  Une seule chose changée par l'écran Stammdaten : UNE ESPACE FINALE au nom
//  canonique. Le plan n'a pas bougé d'un caractère. Différentiel A → B → A,
//  restauré dans le même tick.
//
//                                       ÉTAT A            ÉTAT B (l'espace)
//    Stunden ▸ VERLAUF · KW 34 ....  2 Einsätze·15:00 h  0 Einsätze · 0:00 h
//    …et les ONZE semaines du Verlauf ..... leurs heures  toutes à zéro
//    Stunden ▸ URLAUB · Genommen 2026  2 Tage            5 Tage
//      + puce ......................... GEBUCHT 5 · −3 VERDRÄNGT   (éteinte)
//    Lohn-Monat · ligne T14-MA-B ..... 🤒 3 KRANK 🏖 2 URLAUB  (les deux parties)
//
//  CONTRÔLE INTERNE, DÉCISIF : au même instant, sur le MÊME tableau,
//  `T14-MA-C 🤒 5 KRANK` GARDE sa puce — son nom n'a pas été touché. Ce n'est
//  pas l'écran qui tombe, c'est l'homme dont le nom diverge.
//
//  ────────────────────────────────────────────────────────────
//  POURQUOI LE n°320 NE POUVAIT PAS LES VOIR — LA LEÇON
//  ────────────────────────────────────────────────────────────
//  Le n°320 balayait `e.name === name` et son revers `x.name !== name`. Les
//  trois sites tombés n'ont NI L'UNE NI L'AUTRE forme :
//
//  FORME (a) — l'égalité, avec un autre appariement de variables.
//    `modules/verwaltung/logic.js` l.549 : `a.name !== ma.name`. Le nom de
//    l'ANTRAG contre celui des STAMMDATEN. `belegteTageAusFakten` rend `{}`,
//    `verdraengteUrlaubstage` ne trouve plus rien, `Genommen` remonte de 2 à
//    5 : le n°235 ressuscité par une espace.
//
//  FORME (b) — LE NOM COMME CLÉ, et c'est la découverte. `gleicherName`
//    corrige des COMPARAISONS ; il est SANS POUVOIR sur un accès indexé, où
//    rien n'est comparé du tout :
//      · `computeWeek(w).perMA[name]` — clés posées avec le nom de la CELLULE
//        (que `weekEinsaetze` l.247 `clean`e DÉJÀ), demandées avec celui des
//        STAMMDATEN, qui arrive BRUT ;
//      · `LohnBereich.jsx` l.148 `map.set(ma.name,…)` contre l.396
//        `katsJeMa.get(A.name)`, et son moteur `berechneLohnMonat` qui
//        remplit UNE carte par DEUX portes — `map[e.name]` (cellule) et
//        `map[name]` (Stammdaten). Un `Map` ne pardonne pas l'espace.
//
//  FAMILLE (i) — une porte de trop : la convention existe (`clean`,
//  `gleicherName`, n°276/n°319/n°320) et ces portes s'en dispensent.
//
//  ────────────────────────────────────────────────────────────
//  LE CORRECTIF, ET CE QU'IL N'EST PAS
//  ────────────────────────────────────────────────────────────
//  UNE règle sous DEUX visages, dans `lib/format.js` : `namensSchluessel`
//  quand on INDEXE, `gleicherName` quand on COMPARE — et le second est
//  DÉFINI par le premier, donc ils ne peuvent plus diverger. Sémantique
//  strictement inchangée (`clean`) : aucune règle métier inventée.
//
//  CE QU'IL NE FAIT PAS : la CASSE reste distincte. L'élargir serait une
//  décision de le propriétaire — c'est la question `Q15`, ouverte et gelée. Ce banc
//  ASSERTE ce gel (⑬), comme le n°320 avant lui.
//
//  Invariants : TIME (onze semaines d'heures rendues invisibles), IDENTITY
//  (le même homme, deux réponses selon l'écran), MONEY (le mécanisme est
//  atteint : absences PAYÉES et solde de congés — ⑦ le prouve au centime,
//  ce que la production n'a pas pu faire faute de taux sur le sujet).
//
//  CE QUE CE BANC PROUVE :
//    UNIT  ① l'autorité est UNE — `gleicherName` dérive de `namensSchluessel`
//          ② `perMA` : les 2 Einsätze · 15:00 h reviennent, avec rouge-avant
//          ③ `maCount` : un homme compte pour un
//          ④ `weekAuslastung` + `arbzgMap` : charge et ArbZG restent lisibles
//          ⑤ `belegteTageAusFakten` → `Genommen` : 5 bookés, 2 pris, 3 rendus
//          ⑥ `berechneLohnMonat` : UNE ligne, heures ET absences payées
//          ⑦ MONEY au centime — le montant ne dépend pas d'une espace
//          ⑬ la LIMITE : la casse ne bouge pas
//    KETTE ⑧ plan → Lohn : le vrai pont `kategorienAusDaten` traversé
//          ⑨ Lohn → Prüfassistent : une ligne, et l'avance SAISIE s'y colle
//          ⑩ planungsAssistent → einsatzsteuerung : l'assistant VOIT la charge
//          ⑪ Nachweis ↔ Lohn-Monat : le même homme, le même argent
//          ⑫ verwaltung → lohn : le Krank qui déclasse l'Urlaub, bout à bout
// ============================================================
import { describe, it, expect, vi, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { computeWeek, weekAuslastung, allEinsaetze, weekEinsaetze, emptyBlock } from "../woche.js";
import { arbzgMap } from "../planungsAssistent.js";
import { namensSchluessel, gleicherName } from "../format.js";
// Les VRAIS modules voisins — étage KETTE. Aucun n'est simulé.
import { berechneLohnMonat, maVerlauf } from "../../modules/lohn/logic.js";
import { kategorienAusDaten, nachweisMonat } from "../../modules/lohn/nachweis.js";
import { lohnZeilenAus } from "../../modules/lohn/pruefassistent.js";
import { belegteTageAusFakten, verdraengteUrlaubstage } from "../../modules/verwaltung/logic.js";
import { scoreBeitraege } from "../../modules/einsatzsteuerung/logic.js";

// ------------------------------------------------------------
//  LE SUJET, TEL QU'IL EST EN PRODUCTION
// ------------------------------------------------------------
const ZELLE = "T14-MA-B";        // ce qui est écrit dans la cellule du plan
const KANON = "T14-MA-B ";       // ce que portent les Stammdaten — UNE espace
const DO = 3, SO = 6;
const MONTAG = new Date(2026, 7, 17);              // KW 34 · 17.08.2026
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de 2026 ;
//  sans horloge tenue il rougit dès le 01.01.2027. Tenue dès le chargement, rendue à la fin. Mêmes assertions.
vi.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
afterAll(() => { vi.useRealTimers(); });
const MONAT = "2026-08";

// `T14-MA-B` n'a AUCUN taux en production (`2× OHNE SATZ`) : c'est pourquoi
// la mesure d'écran n'a pas pu chiffrer MONEY. Le banc pose donc DEUX sujets :
// le sujet réel sans taux, et son jumeau AVEC taux — 22,00 €/h, le taux réel
// de `T4-MA-STORNO`, l'homme sur lequel la file l.191 ira chercher les euros.
const SD = {
  mitarbeiter: [
    { id: "3r9br6e", name: KANON, vertrag: "vollzeit_168" },
    { id: "qj97n7h", name: "T14-MA-C", vertrag: "vollzeit_168" },
  ],
  loehne: { "3r9br6e": { std: 22 } },
};

const mkPers = (name, tage) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  tage.forEach((d) => { perDay[d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** KW 34 telle qu'elle est au plan : DEUX journées de 8 h sous le nom de la
 *  CELLULE — `2 Einsätze · 15:00 h netto` relevés à l'écran (8 h moins la
 *  pause légale de 30 min, deux fois : ArbZG §4). */
function mkWoche(zellName = ZELLE) {
  const b = emptyBlock();
  b.titles[DO] = "P-TEST17-STORNO";
  b.days[DO] = { ...b.days[DO], uhrzeit: "07:00-15:00", kunde: "DB Netz", status: "Erfolgreich" };
  b.titles[SO] = "P-TEST48-ZUSCHLAG";
  b.days[SO] = { ...b.days[SO], uhrzeit: "18:00-02:00", kunde: "DB Netz", status: "Erfolgreich" };
  b.pers = [mkPers(zellName, [DO, SO])];
  return { tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] };
}
const mkData = (zellName = ZELLE) => ({ weeks: [mkWoche(zellName)], stammdaten: SD });

/** Les Einsätze du mois, tels que les écrans de paie les reçoivent. */
const einsaetzeMitDatum = (zellName = ZELLE) =>
  allEinsaetze(mkData(zellName)).map((e) => {
    const d = new Date(MONTAG.getTime() + e.tag * 86400000);
    return { ...e, date: d };
  });

/** Les deux Anträge APPROUVÉS du sujet, mesurés en production : Urlaub du
 *  24 au 28.08 (5 jours ouvrés BOOKÉS) et Krank du 25 au 27 par-dessus
 *  (3 jours qui reprennent l'Urlaub). Ils portent le nom de la CELLULE. */
const ANTRAEGE = [
  { id: "a1", name: ZELLE, typ: "urlaub", status: "genehmigt", von: "2026-08-24", bis: "2026-08-28" },
  { id: "a2", name: ZELLE, typ: "krank", status: "genehmigt", fileId: "AU-a2" /* 27.10.2026 (R3.2) : Krank AVEC AU */, von: "2026-08-25", bis: "2026-08-27" },
];

/** Le compte d'Urlaub tenu par la Verwaltung — 5 jours réservés. */
const KONTO = { genommen: 5, gebuchteAntraege: { a1: { von: "2026-08-24", bis: "2026-08-28" } } };

// L'ANCIENNE façon de poser/lire la clé, reproduite ICI et NULLE PART
// AILLEURS : c'est le rouge-avant. Le banc exige qu'elle ÉCHOUE là où la
// neuve réussit — sans cela il ne prouverait rien du correctif.
const altIndex = (carte, nom) => carte[nom];
const altGleich = (a, b) => a === b;

// ============================================================
//  ÉTAGE UNIT
// ============================================================
describe("n°321 · UNIT ① — une seule autorité, sous deux visages", () => {
  it("`gleicherName` est DÉFINI par `namensSchluessel` : ils ne peuvent plus diverger", () => {
    const paires = [["T14-MA-B", "T14-MA-B "], [" a", "a "], ["Hans  Müller", " Hans Müller "],
      ["a", "b"], ["", ""], ["Hans", "hans"]];
    for (const [a, b] of paires)
      expect(gleicherName(a, b), `« ${a} » / « ${b} »`)
        .toBe(namensSchluessel(a) === namensSchluessel(b));
  });

  it("la clé est IDEMPOTENTE — la normaliser deux fois ne change rien", () => {
    for (const n of [KANON, ZELLE, "  T14  MA  B  ", null, undefined, 42])
      expect(namensSchluessel(namensSchluessel(n))).toBe(namensSchluessel(n));
  });

  it("le fichier n'a qu'UNE définition de chacune des deux", () => {
    const src = readFileSync(new URL("../format.js", import.meta.url), "utf8");
    expect(src.match(/export const namensSchluessel\s*=/g) || []).toHaveLength(1);
    expect(src.match(/export const gleicherName\s*=/g) || []).toHaveLength(1);
    // …et la seconde passe bien PAR la première : c'est ce qui les lie.
    expect(src).toMatch(/gleicherName\s*=\s*\(a,\s*b\)\s*=>\s*namensSchluessel\(a\)\s*===\s*namensSchluessel\(b\)/);
  });
});

describe("n°321 · UNIT ② — `perMA` : les onze semaines de heures", () => {
  it("LE SOL : nom identique des deux côtés — 2 Einsätze · 15:00 h (mesuré à l'écran)", () => {
    const p = computeWeek(mkWoche()).perMA[namensSchluessel(ZELLE)];
    expect(p.count).toBe(2);
    expect(p.net).toBe(900);            // 15:00 h nettes relevées en production
  });

  it("LE DÉFAUT, REPRODUIT : l'ancien accès indexé rend `undefined`", () => {
    const perMA = computeWeek(mkWoche()).perMA;
    expect(Object.keys(perMA), "la donnée EXISTE — c'est la CLÉ qui la refuse").toHaveLength(1);
    expect(altIndex(perMA, KANON),
      "`0 Einsätze · 0:00 h`, exactement ce qu'affichait l'écran").toBeUndefined();
  });

  it("LE CORRECTIF : demandée sous le nom des Stammdaten, elle répond", () => {
    const p = computeWeek(mkWoche()).perMA[namensSchluessel(KANON)];
    expect(p, "les onze semaines du Verlauf étaient à zéro").toBeDefined();
    expect(p.count).toBe(2);
    expect(p.net).toBe(900);
  });

  it("…et l'espace de l'autre côté (la CELLULE) est traitée pareil", () => {
    const p = computeWeek(mkWoche(" T14-MA-B")).perMA[namensSchluessel(ZELLE)];
    expect(p, "le sens de la divergence ne change pas la réponse").toBeDefined();
    expect(p.count).toBe(2);
  });

  it("③ `maCount` : un homme écrit de deux façons reste UN homme", () => {
    const b = emptyBlock();
    b.titles[DO] = "P-TEST17-STORNO";
    b.days[DO] = { ...b.days[DO], uhrzeit: "07:00-15:00", status: "Erfolgreich" };
    b.pers = [mkPers(ZELLE, [DO]), mkPers("T14-MA-B  ", [DO])];
    const S = computeWeek({ tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] });
    expect(S.maCount, "deux cellules, un seul homme").toBe(1);
    expect(S.perMA[namensSchluessel(KANON)].count).toBe(2);
  });
});

describe("n°321 · UNIT ④ — charge de la semaine et avertissements ArbZG", () => {
  it("`weekAuslastung` se laisse lire sous le nom des Stammdaten", () => {
    const w = weekAuslastung(mkWoche());
    expect(altIndex(w, KANON), "rouge-avant : la pastille Σ h/W disparaissait").toBeUndefined();
    expect(w[namensSchluessel(KANON)]).toBe(900);
  });

  it("`arbzgMap` : la clé `nom|jour` porte le nom normalisé des DEUX côtés", () => {
    // Une journée de plus de dix heures : l'avertissement `>10h` est dû.
    const b = emptyBlock();
    b.titles[DO] = "P-TEST17-STORNO";
    b.days[DO] = { ...b.days[DO], uhrzeit: "06:00-19:00", status: "Erfolgreich" };
    b.pers = [mkPers(ZELLE, [DO])];
    const map = arbzgMap({ tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] });
    expect(altIndex(map, `${KANON}|${DO}`),
      "rouge-avant : un avertissement de SÉCURITÉ qui ne s'affiche pas").toBeUndefined();
    expect(map[`${namensSchluessel(KANON)}|${DO}`]).toEqual([">10h"]);
  });
});

describe("n°321 · UNIT ⑤ — `Genommen` : le congé que personne n'a pris", () => {
  const ma = SD.mitarbeiter[0];

  it("LE DÉFAUT, REPRODUIT : à l'octet près, la carte des faits est VIDE", () => {
    const vide = ANTRAEGE.filter((a) => a.status === "genehmigt" && altGleich(a.name, ma.name));
    expect(vide, "aucun Antrag reconnu → `belegteTageAusFakten` rend {}").toHaveLength(0);
  });

  it("LE CORRECTIF : le Krank reprend TROIS jours d'Urlaub — 5 bookés, 2 pris", () => {
    const belegt = belegteTageAusFakten({ ma, antraege: ANTRAEGE });
    // Le 24 et le 28 restent Urlaub ; du 25 au 27 le Krank l'emporte
    // (KATEGORIE_VORRANG du Nachweis — une seule autorité, n°235).
    expect(belegt["2026-08-24"]).toBe("Urlaub");
    expect(belegt["2026-08-25"]).toBe("Krank");
    expect(belegt["2026-08-26"]).toBe("Krank");
    expect(belegt["2026-08-27"]).toBe("Krank");
    expect(belegt["2026-08-28"]).toBe("Urlaub");

    const rendus = verdraengteUrlaubstage(KONTO, belegt);
    expect(rendus.map((x) => x.tag), "la puce « GEBUCHT 5 · −3 VERDRÄNGT »")
      .toEqual(["2026-08-25", "2026-08-26", "2026-08-27"]);
    expect(rendus.every((x) => x.statt === "Krank")).toBe(true);
    expect(KONTO.genommen - rendus.length, "`Genommen 2026` mesuré à l'écran : 2 Tage").toBe(2);
  });

  it("le contrôle interne de la production : l'homme dont le nom N'A PAS bougé garde tout", () => {
    const autre = { id: "qj97n7h", name: "T14-MA-C" };
    const belegt = belegteTageAusFakten({ ma: autre,
      antraege: [{ name: "T14-MA-C", typ: "krank", status: "genehmigt", fileId: "AU-C", von: "2026-08-25", bis: "2026-08-27" }] });
    expect(Object.keys(belegt)).toHaveLength(3);   // `T14-MA-C 🤒 5 KRANK` garde sa puce
  });
});

describe("n°321 · UNIT ⑥⑦ — le Lohn-Monat : UNE ligne, et l'argent au centime", () => {
  const einsaetze = einsaetzeMitDatum();
  const kats = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0], antraege: ANTRAEGE });

  it("LE DÉFAUT, REPRODUIT : deux portes, deux clés → DEUX lignes pour un homme", () => {
    const alt = {};
    for (const e of einsaetze) alt[e.name] = (alt[e.name] || 0) + 1;   // clé CELLULE
    alt[SD.mitarbeiter[0].name] = alt[SD.mitarbeiter[0].name] || 0;    // clé STAMMDATEN
    expect(Object.keys(alt),
      "ses heures sur l'une, ses absences PAYÉES sur l'autre").toHaveLength(2);
  });

  it("LE CORRECTIF : une seule ligne, qui porte les heures ET les absences payées", () => {
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, monat: MONAT,
      kategorienJeMa: new Map([[SD.mitarbeiter[0].name, kats]]) });
    expect(res.rows, "le même homme ne peut pas avoir deux lignes de paie").toHaveLength(1);
    const A = res.rows[0];
    expect(A.count).toBe(2);
    expect(A.netMin).toBe(900);
    // Les puces mesurées à l'écran : 🤒 3 KRANK et 🏖 2 URLAUB.
    expect(A.katJe.krank.stunden).toBe(24);      // 3 jours × 8 h
    expect(A.katJe.urlaub.stunden).toBe(16);     // 2 jours × 8 h
    expect(A.katStunden).toBe(40);
    expect(res.summe.mitarbeiter, "un homme = un Mitarbeiter compté").toBe(1);
  });

  it("⑦ MONEY AU CENTIME — le montant ne dépend pas d'une espace", () => {
    // Ce que la production n'a pas pu montrer : `T14-MA-B` n'a aucun taux.
    // Ici il en a un (22,00 €/h, celui de `T4-MA-STORNO`), et l'égalité se
    // lit en euros — le SOLL vient du contrat, pas du code : 15 h travaillées
    // + 40 h d'absences payées, à 22,00 €.
    const konto = new Map([[SD.mitarbeiter[0].name, kats]]);
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, monat: MONAT, kategorienJeMa: konto });
    const A = res.rows[0];
    expect(A.grund).toBe(330);          // 15,00 h × 22,00 €
    expect(A.katBetrag).toBe(880);      // 40,00 h × 22,00 €
    expect(A.ohneSatz, "il a un taux — aucune ligne « OHNE SATZ »").toBe(0);
    // La Schicht du dimanche 18:00-02:00 porte nuit ET dimanche : le Brutto
    // dépasse donc la somme nue. On ne fige pas ce montant ici — le barème des
    // majorations appartient aux Stammdaten et n'est pas le sujet du n°321.
    expect(A.zuschlagSum).toBeGreaterThan(0);
    expect(A.brutto).toBeGreaterThan(1210);

    // ET VOICI LE POINT : le différentiel. Le plan écrit AUTREMENT rend le
    // MÊME euro, jusqu'au centime — c'est cela que la production n'a pas pu
    // montrer, faute de taux sur le sujet.
    const autre = berechneLohnMonat({ einsaetze: einsaetzeMitDatum(" T14-MA-B"),
      sd: SD, konfig: {}, monat: MONAT, kategorienJeMa: konto });
    expect(autre.rows).toHaveLength(1);
    expect(autre.rows[0].brutto, "au centime, des deux côtés").toBe(A.brutto);
    expect(autre.rows[0].grund).toBe(330);
    expect(autre.rows[0].katBetrag).toBe(880);
  });

  it("⑬ L'ANCIENNE LIMITE EST TOMBÉE : une casse, UN homme, UNE ligne de paie (n°345, Wortlaut 169)", () => {
    // Ce cas assertait « la casse reste distincte ». le propriétaire a tranché le
    // 26.08 (Q15, branche a) : les deux écritures fusionnent en UNE ligne,
    // et l'argent ne se coupe plus en deux.
    expect(namensSchluessel("t14-ma-b"), "169 : même clé").toBe(namensSchluessel(KANON));
    const res = berechneLohnMonat({ einsaetze: einsaetzeMitDatum("t14-ma-b"), sd: SD,
      konfig: {}, monat: MONAT, kategorienJeMa: new Map([[SD.mitarbeiter[0].name, kats]]) });
    expect(res.rows, "un seul homme, une seule ligne").toHaveLength(1);
  });
});

// ============================================================
//  ÉTAGE KETTE — les VRAIS modules voisins, dans LES DEUX SENS
// ============================================================
describe("n°321 · KETTE ⑧ — AMONT : le plan traverse le vrai pont jusqu'à la paie", () => {
  it("cellule du plan → `kategorienAusDaten` → `berechneLohnMonat` : rien ne se perd", () => {
    // AMONT réel : la semaine, lue par la vraie `weekEinsaetze` de lib/woche.
    const E = weekEinsaetze(mkWoche());
    expect(E.map((e) => e.name), "le plan porte le nom de la CELLULE").toEqual([ZELLE, ZELLE]);

    // Le VRAI pont du module Nachweis, alimenté par les VRAIS Anträge.
    const kats = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0],
      antraege: ANTRAEGE, einsaetze: einsaetzeMitDatum() });
    expect(kats.filter((k) => k.kuerzel === "Krank")).toHaveLength(3);
    expect(kats.filter((k) => k.kuerzel === "Urlaub")).toHaveLength(2);

    // AVAL réel : le moteur de paie du module Lohn.
    const res = berechneLohnMonat({ einsaetze: einsaetzeMitDatum(), sd: SD, konfig: {},
      monat: MONAT, kategorienJeMa: new Map([[SD.mitarbeiter[0].name, kats]]) });
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].netMin, "les heures du PLAN ont traversé").toBe(900);
    expect(res.rows[0].katStunden, "les absences des ANTRÄGE aussi").toBe(40);
  });

  it("`maVerlauf` — l'écran par Mitarbeiter — retrouve ses Einsätze sous le nom des Stammdaten", () => {
    const v = maVerlauf({ einsaetze: einsaetzeMitDatum(), sd: SD, konfig: {},
      name: KANON, periode: "monat" });
    const total = v.rows.reduce((s, g) => s + g.n, 0);
    expect(total, "« Keine Einsätze für diesen Mitarbeiter » sous un nom qui diverge").toBe(2);
  });
});

describe("n°321 · KETTE ⑨ — AVAL : le Prüfassistent lit ce que la paie lui donne", () => {
  it("une ligne, et l'avance SAISIE à la main s'y rattache", () => {
    const kats = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0], antraege: ANTRAEGE });
    const res = berechneLohnMonat({ einsaetze: einsaetzeMitDatum(), sd: SD, konfig: {},
      monat: MONAT, kategorienJeMa: new Map([[SD.mitarbeiter[0].name, kats]]) });

    // Une avance dont le nom a été SAISI (avec l'espace des Stammdaten) et qui
    // ne porte PAS de mitarbeiterId — le cas ordinaire du formulaire.
    const zeilen = lohnZeilenAus({ res, sd: SD,
      vorschuesse: [{ name: KANON, betrag: 200, mitarbeiterId: null }], kraftstoff: [] });
    expect(zeilen, "une ligne par homme").toHaveLength(1);
    expect(zeilen[0].vorschussOffen, "une avance qu'on ne voit pas est une avance qu'on ne retient pas")
      .toBe(200);
  });

  it("…et deux hommes SANS identifiant ne se confondent pas pour autant", () => {
    const res = berechneLohnMonat({ einsaetze: einsaetzeMitDatum(), sd: {}, konfig: {}, monat: MONAT });
    const zeilen = lohnZeilenAus({ res, sd: {},
      vorschuesse: [{ name: "QUELQU-UN-DAUTRE", betrag: 500, mitarbeiterId: null }], kraftstoff: [] });
    expect(zeilen[0].vorschussOffen, "`null === null` n'est pas une identité").toBe(0);
  });
});

describe("n°321 · KETTE ⑩ — l'assistant de planification VOIT la charge du candidat", () => {
  it("`arbzgMap`/`weekAuslastung` (lib) → `scoreBeitraege` (module einsatzsteuerung)", () => {
    const b = emptyBlock();
    b.titles[DO] = "P-TEST17-STORNO";
    b.days[DO] = { ...b.days[DO], uhrzeit: "06:00-19:00", status: "Erfolgreich" };
    b.pers = [mkPers(ZELLE, [DO])];
    const week = { tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] };

    const ctx = { sd: SD, arbzg: arbzgMap(week), wochenMinuten: weekAuslastung(week),
      monatsMinuten: weekAuslastung(week), qualis: [], verfuegbar: () => "" };
    // Le candidat est proposé sous le nom des STAMMDATEN — c'est la liste que
    // l'écran de planification déroule.
    const r = scoreBeitraege(KANON, ctx, { tag: DO, funktion: "100 SI" });
    const par = Object.fromEntries(r.beitraege.map((x) => [x.code, x.wert]));
    expect(par.arbzg, "un candidat qui paraît sans avertissement remonte en tête").toBe(1);
    expect(par.wochenLast, "…et qui paraît libre de toute charge").toBeGreaterThan(0);
    expect(par.monatsLast).toBeGreaterThan(0);
  });
});

describe("n°321 · KETTE ⑪⑫ — le même homme, le même argent, d'un module à l'autre", () => {
  it("Nachweis (module lohn) et Lohn-Monat (module lohn) racontent LE MÊME argent", () => {
    const kats = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0], antraege: ANTRAEGE });
    const res = berechneLohnMonat({ einsaetze: einsaetzeMitDatum(), sd: SD, konfig: {},
      monat: MONAT, kategorienJeMa: new Map([[SD.mitarbeiter[0].name, kats]]) });
    // Le Nachweis est appelé avec le nom des STAMMDATEN, les Einsätze portent
    // celui de la CELLULE : c'est le passage exact qui cédait.
    const n = nachweisMonat({ monat: MONAT, name: KANON, sd: SD,
      einsaetze: einsaetzeMitDatum(), kategorien: kats });
    expect(n.zeilen.filter((z) => z.art === "einsatz"),
      "un Stundennachweis vide n'est pas un mois sans travail").toHaveLength(2);
    expect(n.lohnkosten.kategorien.krank.summe).toBe(res.rows[0].katJe.krank.summe);
    expect(n.lohnkosten.kategorien.urlaub.summe).toBe(res.rows[0].katJe.urlaub.summe);
  });

  it("verwaltung → lohn : le Krank qui déclasse l'Urlaub est le MÊME fait des deux côtés", () => {
    // La Verwaltung tranche « qu'est devenu ce jour ? » …
    const belegt = belegteTageAusFakten({ ma: SD.mitarbeiter[0], antraege: ANTRAEGE });
    const krankTage = Object.values(belegt).filter((k) => k === "Krank").length;
    const urlaubTage = Object.values(belegt).filter((k) => k === "Urlaub").length;
    // … et la paie paie exactement ces jours-là, sans en inventer un.
    const kats = kategorienAusDaten({ monat: MONAT, ma: SD.mitarbeiter[0], antraege: ANTRAEGE });
    expect(kats.filter((k) => k.kuerzel === "Krank")).toHaveLength(krankTage);
    expect(kats.filter((k) => k.kuerzel === "Urlaub")).toHaveLength(urlaubTage);
    expect(krankTage + urlaubTage, "5 jours calendaires ouvrés, jamais comptés deux fois").toBe(5);
  });
});
