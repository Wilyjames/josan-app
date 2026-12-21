// ============================================================
//  P1 P54 (d2) · PREMIÈRE TRANCHE — LES JOURS DE LA PERSONNE COMPTENT.
//
//  Aujourd'hui un jour d'Urlaub est chaque jour du lundi au vendredi, pour
//  tout le monde : une semaine de congé coûte cinq jours, même à qui travaille
//  trois jours. Tant que c'est vrai, les règles b et c de l'Urlaubsregel sont
//  FAUSSES (M5, 8ozg § B) — douze jours décomptés lun–ven ne font que
//  2,4 semaines, sous le minimum légal.
//
//  Cette tranche pose les jours de la personne, DATÉS, et fait suivre le
//  décompte. Elle ne touche NI les soldes existants (§ 10 de la fiche de
//  ma-a : marqueur d'unité, mesure, conversion), NI la porte de réservation,
//  NI l'écran. Chacune de ces trois parts a ses propres bancs rouges, et elles
//  viennent ensuite.
//
//  DEUX INTERRUPTEURS, TOUS DEUX ÉTEINTS : `lohn:urlaub_regel` (d1) ET
//  `lohn:urlaub_regel_tage` (d2). L'un éteint, le décompte d'aujourd'hui.
//
//  ROUGE ATTENDU sur 8b2c35a640 avec le seul neuf greffé et `urlaubstageListe`
//  NON branchée : tout ce qui demande aux jours de la personne de compter.
// ============================================================
import { afterEach, describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../schalterKarte.js";
import {
  ARBEITSTAGE_STANDARD, URLAUB_REGEL_TAGE_SCHALTER,
  arbeitstageAm, arbeitstageWirksam, arbeitstageAnzahl, arbeitstageNormalisieren,
  arbeitstageWechsel, istArbeitstag, urlaubRegelTageAn, urlaubRegelTageSetzen, urlaubstageListeLunVen,
} from "../arbeitstage.js";
import { URLAUB_REGEL_SCHALTER } from "../urlaubRegel.js";
import { urlaubstage, urlaubstageListe, wirksameUrlaubstage, neueUrlaubstage } from "../../modules/verwaltung/logic.js";
import { abwesenheitsTage } from "../../modules/lohn/stundenkontoGutschrift.js";

//  Lundi 16 au dimanche 22 novembre 2026.
const LU = "2026-11-16", DI = "2026-11-22", SA = "2026-11-21";
const LUN_VEN = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"];

const ma = (arbeitstage, verlauf = null) => ({ id: "ma-test", name: "MA-Test", vertrag: "teilzeit_80",
  ...(arbeitstage ? { arbeitstage } : {}), ...(verlauf ? { arbeitstageVerlauf: verlauf } : {}) });
const TROIS = ma([1, 2, 3]);          // lundi, mardi, mercredi
const AVEC_SAMEDI = ma([2, 6]);       // mardi et samedi

//  LES DEUX clés. Une seule allumée ne doit RIEN faire.
const LES_DEUX = () => schalterLeserSetzen(() => ({ [URLAUB_REGEL_SCHALTER]: "an", [URLAUB_REGEL_TAGE_SCHALTER]: "an" }));

afterEach(() => { schalterLeserSetzen(null); urlaubRegelTageSetzen(null); });

describe("P1 P54 (d2) · ① ÉTEINT : le décompte d'aujourd'hui, à l'octet", () => {
  it("sans carte, la clé est ÉTEINTE", () => {
    expect(urlaubRegelTageAn()).toBe(false);
  });
  it("une semaine de congé coûte cinq jours, comme aujourd'hui", () => {
    expect(urlaubstageListe(LU, DI)).toEqual(LUN_VEN);
    expect(urlaubstage(LU, DI)).toBe(5);
  });
  it("② des CASES POSÉES ne changent rien tant que les clés sont éteintes", () => {
    expect(urlaubstageListe(LU, DI, TROIS), "la donnée seule ne décide de rien").toEqual(LUN_VEN);
    expect(urlaubstage(LU, DI, TROIS)).toBe(5);
    expect(arbeitstageWirksam(TROIS), "et les jours effectifs sont lun–ven").toEqual(ARBEITSTAGE_STANDARD);
  });
  it("la clé de d1 SEULE ne suffit pas", () => {
    schalterLeserSetzen(() => ({ [URLAUB_REGEL_SCHALTER]: "an" }));
    expect(urlaubRegelTageAn()).toBe(false);
    expect(urlaubstageListe(LU, DI, TROIS)).toEqual(LUN_VEN);
  });
  it("la clé de d2 SEULE ne suffit pas non plus", () => {
    schalterLeserSetzen(() => ({ [URLAUB_REGEL_TAGE_SCHALTER]: "an" }));
    expect(urlaubRegelTageAn(), "la règle de d1 est éteinte : les jours ne comptent pas").toBe(false);
    expect(urlaubstageListe(LU, DI, TROIS)).toEqual(LUN_VEN);
  });
  it("sans `ma`, c'est lun–ven même les deux clés allumées", () => {
    LES_DEUX();
    expect(urlaubstageListe(LU, DI)).toEqual(LUN_VEN);
  });
});

describe("P1 P54 (d2) · ③ ALLUMÉ : la semaine coûte ce qu'elle coûte", () => {
  it("un 3 j/sem pose une semaine entière : TROIS jours, pas cinq (M5 § E)", () => {
    LES_DEUX();
    expect(urlaubstageListe(LU, DI, TROIS)).toEqual(["2026-11-16", "2026-11-17", "2026-11-18"]);
    expect(urlaubstage(LU, DI, TROIS)).toBe(3);
  });
  it("les jours qu'il ne travaille pas ne lui coûtent RIEN", () => {
    LES_DEUX();
    expect(urlaubstage("2026-11-19", "2026-11-20", TROIS), "jeudi et vendredi").toBe(0);
    expect(urlaubstageListe("2026-11-19", "2026-11-20", TROIS)).toEqual([]);
  });
  it("④ le SAMEDI de qui travaille le samedi coûte un jour", () => {
    LES_DEUX();
    expect(urlaubstageListe(SA, SA, AVEC_SAMEDI)).toEqual([SA]);
    expect(urlaubstage(SA, SA, AVEC_SAMEDI), "et `urlaubstage` suit AUSSI — c'est elle qui garde la porte").toBe(1);
    expect(urlaubstage(SA, SA), "sans lui, le samedi ne compte toujours pas").toBe(0);
  });
  it("le dimanche n'est un jour de travail pour personne", () => {
    LES_DEUX();
    expect(urlaubstageListe(DI, DI, ma([1, 2, 3, 4, 5, 6]))).toEqual([]);
  });
  it("⑪ SANS CASES, c'est lun–ven — et le droit reste « nicht erfasst » si la règle en a besoin", () => {
    LES_DEUX();
    expect(urlaubstageListe(LU, DI, ma(null))).toEqual(LUN_VEN);
    expect(arbeitstageAnzahl(ma(null)), "« Arbeitstage pro Woche » par défaut").toBe(5);
    expect(arbeitstageAnzahl(TROIS)).toBe(3);
  });
});

describe("P1 P54 (d2) · ⑩ les jours ont une DATE", () => {
  const VERLAUF = ma([1, 2, 3], [{ bis: "2026-10-31", arbeitstage: [1, 2, 3, 4, 5] }]);
  it("passer à 3 j/sem en novembre ne recompte pas le congé de janvier", () => {
    LES_DEUX();
    expect(urlaubstageListe("2026-01-05", "2026-01-11", VERLAUF), "en janvier il travaillait cinq jours")
      .toEqual(["2026-01-05", "2026-01-06", "2026-01-07", "2026-01-08", "2026-01-09"]);
    expect(urlaubstageListe(LU, DI, VERLAUF), "en novembre, trois").toEqual(["2026-11-16", "2026-11-17", "2026-11-18"]);
  });
  it("`arbeitstageAm` lit la fiche au jour dit", () => {
    expect(arbeitstageAm(VERLAUF, "2026-10-15")).toEqual([1, 2, 3, 4, 5]);
    expect(arbeitstageAm(VERLAUF, "2026-11-01")).toEqual([1, 2, 3]);
    expect(arbeitstageAm(VERLAUF), "sans date : ceux d'aujourd'hui").toEqual([1, 2, 3]);
    expect(arbeitstageAm(ma(null)), "une fiche qui ne dit rien ne répond rien").toBe(null);
  });
  it("`arbeitstageWechsel` garde les anciens jours jusqu'à la VEILLE, comme `vertragWechsel`", () => {
    const p = arbeitstageWechsel(ma([1, 2, 3, 4, 5]), [1, 2, 3], "2026-11-01");
    expect(p.arbeitstage).toEqual([1, 2, 3]);
    expect(p.arbeitstageVerlauf).toEqual([{ bis: "2026-10-31", arbeitstage: [1, 2, 3, 4, 5] }]);
    expect(arbeitstageWechsel(ma([1, 2]), [1, 2, 3], "pas une date"), "date illisible = aucun Verlauf, comme avant")
      .toEqual({ arbeitstage: [1, 2, 3] });
  });
  it("une liste illisible est refusée, pas devinée", () => {
    expect(arbeitstageNormalisieren([0, 7, "x", null])).toBe(null);
    expect(arbeitstageNormalisieren([3, 1, 3, 2]), "triée, sans doublon").toEqual([1, 2, 3]);
    expect(arbeitstageNormalisieren("lundi")).toBe(null);
  });
  it("`istArbeitstag` répond sur un jour précis", () => {
    LES_DEUX();
    expect(istArbeitstag(TROIS, "2026-11-16")).toBe(true);
    expect(istArbeitstag(TROIS, "2026-11-19")).toBe(false);
    expect(istArbeitstag(TROIS, "pas une date")).toBe(false);
  });
});

describe("P1 P54 (d2) · ⑨ le PASSÉ ne bouge pas", () => {
  it("une demande déjà posée garde sa liste de dates, clé allumée ou non", () => {
    LES_DEUX();
    const eintrag = { von: LU, bis: DI, tageListe: LUN_VEN };
    expect(wirksameUrlaubstage(eintrag, TROIS), "le procès-verbal passe avant tout recalcul").toEqual(LUN_VEN);
  });
  it("une entrée d'AVANT `tageListe` retombe sur la règle, et celle-là suit la personne", () => {
    LES_DEUX();
    expect(wirksameUrlaubstage({ von: LU, bis: DI }, TROIS)).toEqual(["2026-11-16", "2026-11-17", "2026-11-18"]);
    expect(wirksameUrlaubstage({ von: LU, bis: DI }), "sans personne : lun–ven").toEqual(LUN_VEN);
  });
  it("les jours encore libres d'une demande suivent aussi la personne", () => {
    LES_DEUX();
    const gebucht = { a1: { von: LU, bis: "2026-11-16", tageListe: ["2026-11-16"] } };
    expect(neueUrlaubstage(gebucht, LU, DI, TROIS)).toEqual(["2026-11-17", "2026-11-18"]);
  });
});

describe("P1 P54 (d2) · ⑱ LA PAIE NE BOUGE PAS — la liste lun–ven lui reste", () => {
  const SRC = readFileSync("src/modules/lohn/stundenkontoGutschrift.js", "utf8");
  it("`stundenkontoGutschrift.js` n'appelle PLUS la liste qui suit la personne", () => {
    //  Rouge le jour où quelqu'un lui rebranche `urlaubstageListe` : son crédit
    //  divise par 5 EN DUR (l.61), les deux forment une paire, et les découpler
    //  rouvre le bug 03-M1 (−3,2 h par jour de congé d'un 3 j/sem).
    //
    //  CE QUE CE BANC PROUVE, ET CE QU'IL NE PROUVE PAS (note de M3.ma-a, 87e9).
    //  Sur CETTE branche, il prouve l'inertie : rien ici ne fait suivre la
    //  personne à ce fichier. Le lot t45 (`lohn:gutschrift_personentage`,
    //  branche m3/t45-gutschrift-1117) lui donne, SOUS SA PROPRE CLÉ, la liste
    //  de la personne ET le diviseur `arbeitstageAnzahl` — les deux ENSEMBLE,
    //  ce qui est justement la paire. Là-bas, ce banc reste une GARDE (on ne
    //  peut pas rebrancher la liste sans toucher au diviseur) mais il ne prouve
    //  plus l'inertie à lui seul : ce sont les 18 clauses de t45 qui s'en
    //  chargent. Je ne l'étends pas ici — il dirait une chose fausse de ce
    //  côté-ci, où la clé de t45 n'existe pas.
    expect(SRC.match(/[^a-zA-Z]urlaubstageListe\(/g) || [], "aucun appel à la liste qui suit la personne").toEqual([]);
    expect((SRC.match(/urlaubstageListeLunVen\(/g) || []).length, "les trois appels passent par la liste nommée").toBe(3);
  });
  it("`abwesenheitsTage` rend les MÊMES jours, clés allumées et cases posées", () => {
    const antraege = [{ typ: "urlaub", status: "genehmigt", von: LU, bis: DI, maId: "ma-test", name: "MA-Test" }];
    const feiertage = ["2026-11-18"];
    const aus = abwesenheitsTage({ ma: TROIS, antraege, feiertage });
    LES_DEUX();
    expect(abwesenheitsTage({ ma: TROIS, antraege, feiertage }), "à l'octet, clé allumée").toEqual(aus);
    expect(Object.keys(aus).sort(), "et ce sont bien les cinq jours lun–ven").toEqual(LUN_VEN);
  });
  it("la liste lun–ven nommée ne suit JAMAIS personne", () => {
    LES_DEUX();
    expect(urlaubstageListeLunVen(LU, DI)).toEqual(LUN_VEN);
    expect(urlaubstageListeLunVen(SA, SA), "ni le samedi de qui le travaille").toEqual([]);
  });
});
