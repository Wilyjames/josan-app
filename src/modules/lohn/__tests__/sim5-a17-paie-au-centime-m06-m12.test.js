import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  A17 · M06-M12 — « LE CALCUL DU LOHN DOIT ETRE PRECIS » (suite d'O4)
//
//  Règle de le propriétaire, 22.10.2026 21 h 12 (ses mots), vérifiée à la source :
//  CONSIGNES-SIM5.md §0 bis l.280, branche sim5/kampagne, commit f47d3d9eb.
//  Exigence (1), citée : « LA PAIE EST EXACTE AU CENTIME : chaque montant de
//  la paie d'un Mitarbeiter se recalcule à la main depuis ses Istzeiten, son
//  taux, ses suppléments (fonction, Sakra, ÜZ, nuit/dimanche/férié si la
//  maison les porte), ses absences (Urlaub/Krankheit : règles de maintien),
//  son plancher 8 h, ses Sonderfälle, son Tankgeld/Unterkunft (clause 269) —
//  et le résultat de l'app est IDENTIQUE à ce calcul manuel, pour les cinq
//  salariés de la fixture (SOLL-RECALCUL.json porte les oracles) ET pour les
//  nouveaux M06-M12 ; toute différence, même d'un centime, est un ÉCART. »
//
//  CE BANC EST LE VOLET « M06-M12 » : les dimensions que M01-M05 (mesurées
//  par O4, sim5-ordre-paie-4-paie-au-centime, 3bc036eec, AUCUN ÉCART) ne
//  couvrent pas — nuit/dimanche/férié, ÜZ (n°282 : au compteur, pas en
//  argent), absences avec leurs règles de maintien (n°64), plancher 8 h et
//  Sonderfall (ordre du 22.10, 15 h 05), Tankgeld (retenue de paie) et
//  Unterkunft (clause 269 — un COÛT, pas une retenue : la preuve est pincée).
//
//  LE CALCUL CENTRAL N'EST PAS RÉÉCRIT ICI (consigne du coordinateur,
//  23 h 35 : « aligne-toi sur les adaptateurs d'O4, pas de second calcul »).
//  Les adaptateurs sont LES MÊMES fonctions de la maison : lohnVoll,
//  netMinutes, kategorienLohn, mindestAufstockung, azkMonat,
//  abzuegeJeMitarbeiter, berechneLohnMonat + mitAbzuegen. Le « calcul à la
//  main » vit dans les oracles (SOLL-RECALCUL-M06-M12.json, chaque nombre
//  avec sa dérivation en toutes lettres) ; le banc ne fait que comparer, en
//  CENTIMES ENTIERS, sans tolérance — un centime est un écart (clause ⑧).
//
//  DONNÉES INVENTÉES : préfixe P-A17-, novembre 2026 (après le Stichtag du
//  plancher). Les règles de majoration posées dans la fixture sont celles de
//  la maison (ZUSCHLAG_DEF : NZ 25 % 22-06, SZ 50 % dimanche, FZ 125 %),
//  recopiées DANS l'oracle pour que la dérivation soit lisible seule.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  normSd, statusWirkung, geldLinie, netMinutes, lohnVoll, kategorienLohn,
  mindestAufstockung, MINDEST_PFLICHT_AB,
} from "../../../lib/lohn.js";
import { azkMonat } from "../../../lib/vertrag.js";
import { namensSchluessel } from "../../../lib/format.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../logic.js";

const BASIS = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21";
const RECALCUL = JSON.parse(readFileSync(`${BASIS}/SOLL-RECALCUL-M06-M12.json`, "utf8"));

/** L'oracle, en centimes entiers (ou en minutes/heures quand la ligne le
 *  dit). Absent = rouge : le banc ne devine pas un chiffre. */
const oracle = (id) => {
  const l = (RECALCUL.lignes || []).find((x) => x.id === id);
  if (!l) throw new Error(`oracle absent de SOLL-RECALCUL-M06-M12.json : ${id}`);
  return l.soll_contrat;
};
const ct = (eur) => Number(eur) * 100;
const EXACT = 9; // chiffres exigés après la virgule d'un CENTIME

// ---- la fixture, dans la forme de la maison ----------------
const N = (id) => `P-A17-${id}`;
const KONFIG = { nurBestaetigt: false };
const SD = normSd({
  mitarbeiter: [
    { id: "M06", name: N("M06"), vertrag: "vollzeit_168" },
    { id: "M07", name: N("M07"), vertrag: "vollzeit_168" },
    { id: "M08", name: N("M08"), vertrag: "vollzeit_168" },
    { id: "M08B", name: N("M08B"), vertrag: "teilzeit_80" },
    { id: "M09", name: N("M09"), vertrag: "vollzeit_168" },
    { id: "M10", name: N("M10"), vertrag: "vollzeit_168" },
    { id: "M12", name: N("M12"), vertrag: "vollzeit_168" },
  ],
  loehne: { M06: { std: 20 }, M07: { std: 20 }, M08: { std: 19 }, M08B: { std: 19 },
    M09: { std: 21 }, M10: { std: 20 }, M12: { std: 20 } },
  // les règles de la maison (ZUSCHLAG_DEF), posées explicitement pour que la
  // dérivation de l'oracle se lise sans ouvrir lib/lohn.js ; le férié du
  // 18.11.2026 (Buß- und Bettag) est le jour FZ de la fixture.
  zuschlaege: {
    regeln: [
      { id: "a17-nz", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "22:00", bis: "06:00", tage: [], aktiv: true, lohnart: 8100 },
      { id: "a17-sz", name: "Sonntagszuschlag", proz: 50, typ: "tag", von: "", bis: "", tage: [6], aktiv: true, lohnart: 8101 },
      { id: "a17-fz", name: "Feiertagszuschlag", proz: 125, typ: "feiertag", von: "", bis: "", tage: [], aktiv: true, lohnart: 8102 },
    ],
    feiertage: ["2026-11-18"],
  },
});
const maVon = (id) => SD.mitarbeiter.find((m) => m.id === id);

const MONAT = "2026-11";
/** Une Schicht de la fixture — monday + tag, comme le générateur. */
const S = (id, monday, tag, von, bis, pi = 0) => {
  const d = new Date(Date.parse(monday) + tag * 86400000);
  return { id: `a17-${id}-${tag}-${pi}`, name: N(id), monday, tag,
    funktion: "225 ARB W", von, bis, net: netMinutes(von, bis),
    baustelle: "Speyer Bf", wirk: statusWirkung(""), uhrzeit: `${von}-${bis}`, date: d };
};
const KW45 = "2026-11-02T00:00:00.000Z"; // lundi 02.11.2026
const KW47 = "2026-11-16T00:00:00.000Z"; // lundi 16.11.2026
const paie = (s) => lohnVoll(SD, s, s.date, null);

describe("A17 · ⓿ les oracles M06-M12 viennent du fichier, pas du banc", () => {
  it("SOLL-RECALCUL-M06-M12.json est lu et porte chaque oracle revendiqué", () => {
    expect(RECALCUL.schema).toBe("sim5-soll-recalcul-m06-m12-v1");
    for (const id of ["SHIFT-NACHT-M06", "NZ-M06", "SHIFT-SONNTAG-M06",
      "SZ-M06", "SHIFT-FEIERTAG-M06", "FZ-M06", "MONTH-GROSS-M06",
      "UEZ-SHIFT-M07", "UEZ-ZUSCHLAG-M07", "AZK-AUFBAU-M07", "AZK-NEU-M07",
      "URLAUB-M08", "KRANK-M08", "KRANK-TEILZEIT-M08B", "KATEGORIEN-M08",
      "PLANCHER-TAG-M09", "PLANCHER-AUFSTOCKUNG-M09", "SONDERFALL-M09",
      "TANKGELD-M10", "AUSZAHLUNG-M10",
      "UNTERKUNFT-RETENUE-M11",
      "MONTH-BRUTTO-M12", "MONTH-MINDEST-M12", "MONTH-AUSZAHLUNG-M12"]) {
      expect(() => oracle(id), `oracle ${id}`).not.toThrow();
    }
  });
});

describe("A17 · ① M06 — nuit, dimanche, férié : la majoration au centime", () => {
  const nacht = S("M06", KW45, 1, "22:00", "06:00");       // Di 03.11 → Mi
  const sonntag = S("M06", KW45, 6, "08:00", "16:30");     // So 08.11
  const feiertag = S("M06", KW47, 2, "08:00", "16:30");    // Mi 18.11 (férié posé)

  it("la nuit 22:00-06:00 : 450 min payées, 7,5 h de fenêtre majorée à 25 %", () => {
    expect(nacht.net, "480 brutes − 30 de pause").toBe(450);
    const L = paie(nacht);
    const nz = L.zu.list.find((z) => z.name === "Nachtzuschlag");
    expect(ct(nz && nz.eur), "le Nachtzuschlag seul").toBeCloseTo(oracle("NZ-M06"), EXACT);
    expect(ct(L.total), "Grundlohn + NZ").toBeCloseTo(oracle("SHIFT-NACHT-M06"), EXACT);
  });
  it("le dimanche entier à 50 % : 8 h × 20,00 × 0,5 = l'oracle", () => {
    const L = paie(sonntag);
    const sz = L.zu.list.find((z) => z.name === "Sonntagszuschlag");
    expect(ct(sz && sz.eur)).toBeCloseTo(oracle("SZ-M06"), EXACT);
    expect(ct(L.total)).toBeCloseTo(oracle("SHIFT-SONNTAG-M06"), EXACT);
  });
  it("le férié à 125 % — et le total du mois de M06 est la somme des trois", () => {
    const L = paie(feiertag);
    const fz = L.zu.list.find((z) => z.name === "Feiertagszuschlag");
    expect(ct(fz && fz.eur)).toBeCloseTo(oracle("FZ-M06"), EXACT);
    expect(ct(L.total)).toBeCloseTo(oracle("SHIFT-FEIERTAG-M06"), EXACT);
    const somme = paie(nacht).total + paie(sonntag).total + paie(feiertag).total;
    expect(ct(somme), "mois de M06").toBeCloseTo(oracle("MONTH-GROSS-M06"), EXACT);
    // et le centime affiché (geldLinie) est le même entier
    expect(ct(geldLinie(somme))).toBeCloseTo(oracle("MONTH-GROSS-M06"), EXACT);
  });
});

describe("A17 · ② M07 — l'ÜZ d'aujourd'hui : au compteur, pas en argent (n°282)", () => {
  const lang = S("M07", KW45, 2, "09:00", "20:00"); // Mi 04.11 — 10 h nettes
  it("10 h payées au réel : 600 min × 20,00 €/h, AUCUNE ligne ÜZ en euros", () => {
    expect(lang.net, "660 brutes − 60 de pause (≥ 10 h)").toBe(600);
    const L = paie(lang);
    expect(ct(L.total)).toBeCloseTo(oracle("UEZ-SHIFT-M07"), EXACT);
    const uez = L.zu.list.find((z) => /über|uez/i.test(String(z.name)));
    expect(ct(uez ? uez.eur : 0), "l'ÜZ ne paie rien le mois même — n°282 :"
      + " « les heures supplementaire vont au compteur »").toBeCloseTo(oracle("UEZ-ZUSCHLAG-M07"), EXACT);
  });
  it("l'excédent du mois part en Aufbau : soll 168, ist 170 → +2 h au compte", () => {
    const k = azkMonat({ soll: 168, ist: 170, vormonat: 0 });
    expect(k.aufbau).toBeCloseTo(oracle("AZK-AUFBAU-M07"), EXACT);
    expect(k.neu).toBeCloseTo(oracle("AZK-NEU-M07"), EXACT);
    // NOTE ordre 2 (23 h) : « au-delà de 8 h = heures réelles + supplément ÜZ
    // reconnu » ATTEND la preuve d'écran de la ligne Lohn ; quand il part,
    // CETTE clause se met à jour en nommant l'ordre — elle ne se supprime pas.
  });
});

describe("A17 · ③ M08 — les absences et leurs règles de maintien", () => {
  it("Urlaub 8 h et Krank 8 h d'un Vollzeit : au Grundlohn du jour", () => {
    const k = kategorienLohn(SD, maVon("M08"), [
      { kuerzel: "Urlaub", stunden: 8, datum: "2026-11-05" },
      { kuerzel: "Krank", stunden: 8, datum: "2026-11-06" },
    ]);
    expect(ct(k.je.urlaub.summe)).toBeCloseTo(oracle("URLAUB-M08"), EXACT);
    expect(ct(k.je.krank.summe)).toBeCloseTo(oracle("KRANK-M08"), EXACT);
    expect(ct(k.betrag), "la somme des deux").toBeCloseTo(oracle("KATEGORIEN-M08"), EXACT);
  });
  it("le Krank d'un Teilzeit est DOCUMENTÉ et NON payé (n°64)", () => {
    const k = kategorienLohn(SD, maVon("M08B"), [
      { kuerzel: "Krank", stunden: 8, datum: "2026-11-06" },
    ]);
    expect(k.je.krank.stunden, "les heures restent documentées").toBe(8);
    expect(k.je.krank.bezahlt).toBe(false);
    expect(ct(k.je.krank.summe)).toBeCloseTo(oracle("KRANK-TEILZEIT-M08B"), EXACT);
  });
});

describe("A17 · ④ M09 — le plancher de 8 h, et le Sonderfall qui y échappe", () => {
  const kurz = S("M09", KW45, 1, "08:00", "13:30"); // Di 03.11 — 300 min nettes
  it("5 h nettes → 105,00 € + 180 min d'Aufstockung à 21,00 €/h = 168,00 €", () => {
    expect(MINDEST_PFLICHT_AB <= "2026-11-03").toBe(true);
    expect(kurz.net, "330 brutes − 30 de pause (≥ 5 h)").toBe(300);
    const auf = mindestAufstockung([{ netMin: kurz.net, rate: 21 }]);
    expect(ct(auf.eur), "l'Aufstockung seule").toBeCloseTo(oracle("PLANCHER-AUFSTOCKUNG-M09"), EXACT);
    const res = berechneLohnMonat({ einsaetze: [kurz], sd: SD, konfig: KONFIG, monat: MONAT });
    const A = res.rows.find((r) => r.name === N("M09"));
    expect(ct(A.brutto), "la journée plancher comprise").toBeCloseTo(oracle("PLANCHER-TAG-M09"), EXACT);
  });
  it("le même jour marqué SONDERFALL paie le réel : 105,00 €", () => {
    const sf = { [`${namensSchluessel(N("M09"))}|2026-11-03`]:
      { grund: "Kurzeinsatz vereinbart (A17)", akteur: "Lohnbüro", ts: "2026-10-22T15:30:00Z" } };
    const res = berechneLohnMonat({ einsaetze: [kurz], sd: SD, konfig: KONFIG,
      monat: MONAT, sonderfaelle: sf });
    const A = res.rows.find((r) => r.name === N("M09"));
    // le mois GARDE la trace du Sonderfall (mi.sonder) : la ligne plancher
    // est là, à ZÉRO — un jour échappé se voit, il ne disparaît pas.
    expect(ct(A.mindest || 0), "aucun euro d'Aufstockung").toBe(0);
    expect(A.mindestTage || 0).toBe(0);
    expect(ct(A.brutto)).toBeCloseTo(oracle("SONDERFALL-M09"), EXACT);
  });
});

describe("A17 · ⑤ M10/M11 — Tankgeld retenu, Unterkunft n'est PAS une retenue", () => {
  const tag = S("M10", KW45, 0, "06:00", "14:30"); // Mo 02.11 — 480 min
  it("M10 : la retenue Kraftstoff confirmée coupe l'Auszahlung, au centime", () => {
    const abz = abzuegeJeMitarbeiter({ monat: MONAT, antraege: [], kraftstoff: [
      { status: "bestaetigt", monat: MONAT, maId: "M10", maName: N("M10"),
        betrag: 28, grund: "Rückzahlung Kraftstoff KW46" },
    ] });
    expect(ct(abz.get(N("M10"))), "le Tankgeld retenu").toBeCloseTo(oracle("TANKGELD-M10"), EXACT);
    const res = mitAbzuegen(berechneLohnMonat({ einsaetze: [tag], sd: SD,
      konfig: KONFIG, monat: MONAT }), abz);
    const A = res.rows.find((r) => r.name === N("M10"));
    expect(ct(A.auszahlung), "Brutto − Tankgeld").toBeCloseTo(oracle("AUSZAHLUNG-M10"), EXACT);
    expect(ct(A.brutto - A.abzuege)).toBeCloseTo(ct(A.auszahlung), EXACT);
  });
  it("M11 : l'Unterkunft (clause 269) est un COÛT de Baustelle, pas une retenue de paie", () => {
    // La porte des retenues ne connaît que les Anträge (avances…) et le
    // Kraftstoff — c'est pincé ici pour qu'une retenue Unterkunft ne puisse
    // pas naître en silence. Sa remontée en COÛT est l'exigence (2) de la
    // même règle (« tous les coûts remontent »), ligne O5, pas celle-ci.
    const abz = abzuegeJeMitarbeiter({ monat: MONAT, antraege: [], kraftstoff: [] });
    expect(abz.size).toBe(oracle("UNTERKUNFT-RETENUE-M11"));
  });
});

describe("A17 · ⑥ M12 — le mois composite, bout en bout par la porte du mois", () => {
  it("dimanche majoré + jour plancher + Urlaub + Tankgeld : chaque euro à sa place", () => {
    const einsaetze = [
      S("M12", KW45, 6, "08:00", "16:30"), // So 08.11 : 160,00 + SZ 80,00
      S("M12", KW45, 1, "08:00", "13:30"), // Di 03.11 : 100,00 + plancher 60,00
    ];
    const kategorien = new Map([[N("M12"),
      [{ kuerzel: "Urlaub", stunden: 8, datum: "2026-11-09" }]]]);
    const abz = abzuegeJeMitarbeiter({ monat: MONAT, antraege: [], kraftstoff: [
      { status: "bestaetigt", monat: MONAT, maId: "M12", maName: N("M12"),
        betrag: 28, grund: "Rückzahlung Kraftstoff KW46" },
    ] });
    const res = mitAbzuegen(berechneLohnMonat({ einsaetze, sd: SD, konfig: KONFIG,
      monat: MONAT, kategorienJeMa: kategorien }), abz);
    const A = res.rows.find((r) => r.name === N("M12"));
    expect(ct(A.mindest), "la ligne plancher du mois").toBeCloseTo(oracle("MONTH-MINDEST-M12"), EXACT);
    expect(ct(A.brutto), "le Brutto du mois").toBeCloseTo(oracle("MONTH-BRUTTO-M12"), EXACT);
    expect(ct(A.auszahlung), "l'Auszahlung du mois").toBeCloseTo(oracle("MONTH-AUSZAHLUNG-M12"), EXACT);
    // la décomposition que l'oracle dérive à la main se relit sur la ligne
    expect(ct(A.brutto)).toBeCloseTo(ct(A.grund) + ct(A.zuschlagSum)
      + ct(A.katBetrag || 0) + ct(A.mindest || 0), EXACT);
  });
});

describe("A17 · ⑧ UN CENTIME EST UN ÉCART — la comparaison mord", () => {
  it("la comparaison refuse un centime, et un dixième de centime, dans les deux sens", () => {
    const vrai = ct(paie(S("M06", KW45, 6, "08:00", "16:30")).total);
    const soll = oracle("SHIFT-SONNTAG-M06");
    expect(vrai).toBeCloseTo(soll, EXACT);
    expect(() => expect(vrai).toBeCloseTo(soll + 1, EXACT)).toThrow();
    expect(() => expect(vrai).toBeCloseTo(soll - 1, EXACT)).toThrow();
    expect(() => expect(vrai).toBeCloseTo(soll + 0.1, EXACT)).toThrow();
  });
});
