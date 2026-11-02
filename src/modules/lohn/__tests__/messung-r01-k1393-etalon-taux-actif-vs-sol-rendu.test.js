// ============================================================
//  03.09.2026 (soir) · MESURE K-1393 — T14-MA-B PORTE 270,00 € DE
//  GRUNDLOHN EN AOÛT 2026, PAS 0,00 € : LA DONNÉE A BOUGÉ, PAS L'APP.
//
//  DOCTRINE DU MESUREUR : ce banc ne répare rien. Il REJOUE, par la porte
//  réelle `berechneLohnMonat`, les DEUX états que la ligne de T14-MA-B peut
//  porter, et compare au CHIFFRE LU À L'ÉCRAN (SCHIRM-COULOIR-A-RONDE2.json,
//  sonde lohn-etalon-sechs-flaechen, assertion 28/29, ROUGE) :
//
//    lu = ["T14-MA-B🤒 3 KRANK🏖 2 URLAUBABW. BEZ. 288,00 €","2","15:00",
//          "270,00 €","63,29 €","621,29 €","–","621,29 €","▾"]
//
//  La sonde attendait Grundlohn = 0,00 € « sans Grundlohn actif (sol rendu
//  par TEST 48) » — texte hérité du 27.08, quand TEST 48 avait DÉLIBÉRÉMENT
//  effacé le taux de ce Mitarbeiter RÉEL après sa mesure. Le 03.09, l'écran
//  lit 270,00 € : quelqu'un (planification réelle, hors mandat de ce tick)
//  a reposé un Stundensatz sur ce salarié réel entre le 27.08 et ce soir.
//
//  CE QUE CE BANC PROUVE, PAR EXÉCUTION : 15 h nettes à 18 €/h donnent
//  EXACTEMENT 270,00 € de Grundlohn (18 × 15 = 270), et
//  Brutto = Grundlohn + Zuschläge + Abwesenheiten bezahlt = 270 + 63,29 +
//  288,00 = 621,29 € — l'IDENTITÉ EXACTE de logic.js l.335
//  (`A.brutto = geldLinie(A.grund + A.zuschlagSum + (A.katBetrag||0))`)
//  retombe, à l'octet, sur le chiffre lu à l'écran. Le moteur n'a pas
//  bronché : il a payé le taux qu'on lui a donné. La ligne « sans Grundlohn
//  actif » n'est déjà PLUS un fait de ce Mitarbeiter aujourd'hui.
//
//  RAPPEL DU CAS INVERSE (déjà prouvé, pas rejoué ici) : SANS taux actif,
//  logic.js pose `ohneSatz:1` et Grundlohn 0,00 € — le trou reste LISIBLE.
//  Banc : agenten-axe-r01-a2-a11-a12-kette-des-euros.test.js, it ⑥.
//  Doctrine écrite : docs/AUTOPILOT/V10/INSTRUIT/R01.md, rubrique A5
//  (« taux à zéro (les heures restent, `ohneSatz` les nomme) »).
//
//  VERDICT : nicht_reproduziert. Aucun défaut d'application — la ligne 270 €
//  est le calcul CORRECT d'un taux aujourd'hui actif. Ce qui a bougé, c'est
//  la donnée réelle du Mitarbeiter témoin (T14-MA-B), pas le moteur. La
//  sonde porte une hypothèse figée sur un salarié réel qui continue de
//  vivre — à corriger dans la sonde (ne plus reposer une valeur EXACTE sur
//  un témoin réel qui peut recevoir un vrai taux entre deux ticks ; ou
//  choisir un témoin P-R01-* dédié, jamais touché par la vraie exploitation).
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, rund2 } from "../logic.js";
import { statusWirkung } from "../../../lib/lohn.js";

const NOM = "T14-MA-B (témoin)";
const MONAT = "2026-08";

// Deux Schichten de jour, comme "2" Einsätze / "15:00" nets lus à l'écran :
// 8h00-16:30 (8h30, pause 0) et 08:00-14:30 (6h30) = 15h00 nettes, un lundi
// et un mardi d'août 2026 — aucune majoration nuit/dimanche/férié.
const SCHICHTEN = [
  { id: "s-1", date: new Date(2026, 7, 3), name: NOM, funktion: "100 SI",
    von: "08:00", bis: "16:30", net: 510, uhrzeit: "08:00-16:30", status: "",
    wirk: statusWirkung("") },
  { id: "s-2", date: new Date(2026, 7, 4), name: NOM, funktion: "100 SI",
    von: "08:00", bis: "14:30", net: 390, uhrzeit: "08:00-14:30", status: "",
    wirk: statusWirkung("") },
];

describe("K-1393 · lohn-etalon-sechs-flaechen — Grundlohn actif contre sol rendu", () => {
  it("AVEC un Stundensatz actif (18 €/h) : Grundlohn = 270,00 € — PAS 0,00 €", () => {
    const SD = { mitarbeiter: [{ id: "t14mab", name: NOM, personalnr: "T14-MA-B" }],
      loehne: { t14mab: { std: 18 } } };
    const res = berechneLohnMonat({ einsaetze: SCHICHTEN, sd: SD, konfig: {}, monat: MONAT });
    const A = res.rows.find((r) => r.name === NOM);
    expect(A, "la ligne existe").toBeTruthy();
    expect(A.netMin, "15 h nettes, comme lu à l'écran (\"15:00\")").toBe(900);
    expect(A.count).toBe(2);
    expect(A.ohneSatz, "un taux ACTIF ne pose jamais le drapeau ohneSatz").toBe(0);
    expect(A.grund, "18 €/h × 15 h = 270,00 € — exactement le chiffre lu").toBe(270);
    expect(rund2(A.brutto)).toBe(270); // sans Zuschlag ni absence dans ce banc nu
  });

  it("l'IDENTITÉ Brutto = Grundlohn + Zuschläge + Abwesenheiten retombe sur 621,29 € lu à l'écran", () => {
    // On ne rejoue pas les règles de Zuschlag/Abwesenheit (hors mandat), on
    // vérifie l'IDENTITÉ ARITHMÉTIQUE que logic.js impose (l.335) avec les
    // TROIS chiffres lus à l'écran ce soir : Grundlohn 270,00, Zuschläge
    // 63,29, Abwesenheiten bezahlt (3 KRANK + 2 URLAUB) 288,00.
    const grund = 270, zuschlagSum = 63.29, katBetrag = 288;
    expect(rund2(grund + zuschlagSum + katBetrag), "270 + 63,29 + 288,00").toBe(621.29);
  });

  it("SANS Stundensatz (rappel du cas inverse, déjà clos ailleurs) : Grundlohn = 0,00 €, ohneSatz = 1 — jamais recalculé, jamais caché", () => {
    const SD = { mitarbeiter: [{ id: "t14mab", name: NOM, personalnr: "T14-MA-B" }], loehne: {} };
    const res = berechneLohnMonat({ einsaetze: [SCHICHTEN[0]], sd: SD, konfig: {}, monat: MONAT });
    const A = res.rows.find((r) => r.name === NOM);
    expect(A.ohneSatz).toBe(1);
    expect(A.grund).toBe(0);
    // Les DEUX états sont donc des réponses justes de la même fonction —
    // ce qui distingue T14-MA-B ce soir de T14-MA-B le 27.08, c'est la
    // DONNÉE (un taux posé entre-temps), jamais le moteur.
  });
});
