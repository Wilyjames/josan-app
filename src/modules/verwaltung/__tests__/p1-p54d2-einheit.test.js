// ============================================================
//  P1 P54 (d2) · 3/3 — L'UNITÉ D'UN COMPTE, LA MESURE, LA CONVERSION.
//
//  Le piège, en un chiffre (M5, § 10.2) : pour un 3 j/sem qui a posé une
//  semaine civile entière, `anspruch` vaut 12 AVANT et 12 APRÈS (Teilzeit
//  standard 12 ; règle c = 4 × 3 = 12). Le chiffre ne bouge pas, sa valeur
//  double presque, et personne ne voit rien à l'écran. Sans conversion, il
//  manque DEUX jours-personne à la personne — et c'est du congé dû.
//
//  La garde : chaque compte porte SON unité. Clé allumée sans conversion, un
//  compte qui porte un solde reste lun–ven.
//
//  Données FICTIVES. Aucun nom de personne, aucune donnée de paie.
// ============================================================
import { afterEach, describe, it, expect } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { URLAUB_REGEL_SCHALTER } from "../../../lib/urlaubRegel.js";
import { URLAUB_REGEL_TAGE_SCHALTER } from "../../../lib/arbeitstage.js";
import {
  EINHEIT_LUN_VEN, EINHEIT_PERSON, GRUND_ANSPRUCH_SAISI, GRUND_KEINE_LISTE, GRUND_OK, GRUND_SCHON,
  eintragNeuZaehlen, eintragAltZaehlen, kontoEinheit, kontoFolgtPerson, kontoLeer, kontoMessen, kontoUmstellen, umstellungMessen,
  GRUND_UNSTIMMIG,
} from "../urlaubEinheit.js";

//  Lundi, mardi, mercredi.
const MA = { id: "ma-1", name: "MA-Test", vertrag: "teilzeit_80", arbeitstage: [1, 2, 3] };
const SEMAINE = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"];   // lu–ve
const JE_VE = ["2026-11-19", "2026-11-20"];
const LU_MA_ME = ["2026-11-16", "2026-11-17", "2026-11-18"];
const konto = (p = {}) => ({ jahr: 2026, anspruch: "", genommen: 5, uebertrag: 0,
  gebuchteAntraege: { a1: { tage: 5, tageListe: SEMAINE, von: "2026-11-16", bis: "2026-11-22" } }, ...p });

const LES_DEUX = () => schalterLeserSetzen(() => ({ [URLAUB_REGEL_SCHALTER]: "an", [URLAUB_REGEL_TAGE_SCHALTER]: "an" }));
afterEach(() => { schalterLeserSetzen(null); });

describe("P1 P54 (d2) · ⑲ le décompte suit l'unité DU COMPTE, pas la clé seule", () => {
  it("absent = lun-ven, et c'est l'état de tous les comptes aujourd'hui", () => {
    expect(kontoEinheit({})).toBe(EINHEIT_LUN_VEN);
    expect(kontoEinheit({ einheit: EINHEIT_PERSON })).toBe(EINHEIT_PERSON);
    expect(kontoEinheit(null), "aucune donnée à écrire pour cela").toBe(EINHEIT_LUN_VEN);
  });
  it("clé ALLUMÉE mais compte NON converti : il reste lun-ven", () => {
    LES_DEUX();
    expect(kontoFolgtPerson(konto()), "c'est ce qui rend l'option « ne rien faire » impossible").toBe(false);
    expect(kontoFolgtPerson(konto({ einheit: EINHEIT_PERSON }))).toBe(true);
  });
  it("clé ÉTEINTE : même converti, le compte ne suit personne", () => {
    expect(kontoFolgtPerson(konto({ einheit: EINHEIT_PERSON }))).toBe(false);
  });
  it("un compte qui n'a RIEN À PERDRE suit la personne tout de suite", () => {
    LES_DEUX();
    expect(kontoLeer({ jahr: 2026, anspruch: "", genommen: 0, uebertrag: 0 })).toBe(true);
    expect(kontoFolgtPerson({ jahr: 2026, genommen: 0 }), "une embauche neuve n'attend pas une conversion").toBe(true);
    expect(kontoLeer(konto()), "un compte qui porte un solde, lui, attend").toBe(false);
    expect(kontoLeer({ genommen: 0, uebertrag: 3 }), "un report compte").toBe(false);
    expect(kontoLeer({ genommen: 0, genommenJahre: { 2025: 4 } }), "une année passée aussi").toBe(false);
  });
});

describe("P1 P54 (d2) · ⑭ le RECOMPTE est exact — là où le prorata ment", () => {
  it("une semaine civile entière d'un 3 j/sem coûte TROIS jours, pas 1,8", () => {
    expect(eintragNeuZaehlen({ tageListe: SEMAINE }, MA), "prorata : 5 × 3/5 = 3 ici, mais…").toBe(3);
  });
  it("lu/ma/me posés : trois jours — le prorata en offrirait 1,2", () => {
    expect(eintragNeuZaehlen({ tageListe: LU_MA_ME }, MA)).toBe(3);
  });
  it("je/ve posés : ZÉRO — le prorata en prendrait 1,2 qui ne sont pas dus", () => {
    expect(eintragNeuZaehlen({ tageListe: JE_VE }, MA)).toBe(0);
  });
  it("une demi-journée reste une demi-journée", () => {
    expect(eintragNeuZaehlen({ tageListe: ["2026-11-16"], halb: true }, MA)).toBe(0.5);
  });
  it("⑰ SANS `tageListe`, rien n'est deviné", () => {
    expect(eintragNeuZaehlen({ von: "2026-11-16", bis: "2026-11-20" }, MA)).toBe(null);
  });
});

describe("P1 P54 (d2) · la MESURE, en lecture seule", () => {
  it("elle dit l'ancien, le nouveau, l'écart et la raison", () => {
    expect(kontoMessen(konto(), MA)).toMatchObject({ alt: 5, neu: 3, abweichung: -2, grund: GRUND_OK, umstellbar: true });
  });
  it("⑰ un compte sans demande datée SE VOIT, et n'est pas converti", () => {
    const k = { jahr: 2026, genommen: 7, gebuchteAntraege: {} };
    expect(kontoMessen(k, MA)).toMatchObject({ alt: 7, neu: 7, abweichung: 0, grund: GRUND_KEINE_LISTE, umstellbar: false });
  });
  it("⑯ un `anspruch` saisi à la main est SIGNALÉ, jamais converti", () => {
    const m = kontoMessen(konto({ anspruch: 15 }), MA);
    expect(m.anspruchSaisi, "la décision humaine se re-décide, elle ne se convertit pas").toBe(true);
    expect(kontoUmstellen(konto({ anspruch: 15 }), MA, "2026-11-17T00:00:00Z").anspruch, "et le nombre ne bouge pas").toBe(15);
    expect(GRUND_ANSPRUCH_SAISI).toContain("re-decider");
  });
  it("⑳ un compte déjà converti est reconnu comme tel", () => {
    expect(kontoMessen(konto({ einheit: EINHEIT_PERSON }), MA)).toMatchObject({ grund: GRUND_SCHON, umstellbar: false });
  });
  it("㉔ la mesure n'écrit RIEN — elle rend des lignes", () => {
    const k = konto();
    const avant = JSON.stringify(k);
    const r = umstellungMessen({ mitarbeiter: [MA], urlaubKonto: { "ma-1": k } });
    expect(JSON.stringify(k), "le compte mesuré est identique à l'octet").toBe(avant);
    expect(r.zeilen).toHaveLength(1);
    expect(r).toMatchObject({ umstellbar: 1, ohneListe: 0, abweichung: -2 });
    expect(r.zeilen[0]).toMatchObject({ maId: "ma-1", jahr: 2026, einheit: EINHEIT_LUN_VEN, alt: 5, neu: 3 });
  });
  it("la mesure compte ce qu'elle ne sait pas convertir", () => {
    const r = umstellungMessen({ mitarbeiter: [MA, { id: "ma-2", name: "MA-Deux", vertrag: "teilzeit_80" }],
      urlaubKonto: { "ma-1": konto(), "ma-2": { jahr: 2026, genommen: 4, gebuchteAntraege: {} } } });
    expect(r).toMatchObject({ umstellbar: 1, ohneListe: 1 });
  });
});

describe("P1 P54 (d2) · la CONVERSION, pure et idempotente", () => {
  it("elle recompte `genommen` et pose le marqueur, daté", () => {
    const k = kontoUmstellen(konto(), MA, "2026-11-17T06:00:00Z", "feste_tage");
    expect(k.genommen, "cinq jours lun–ven deviennent trois jours-personne").toBe(3);
    expect(k.einheit).toBe(EINHEIT_PERSON);
    expect(k.convertiAm).toBe("2026-11-17T06:00:00Z");
    expect(k.convertiRegel).toBe("feste_tage");
  });
  it("⑳ LA REJOUER NE CHANGE RIEN, et `convertiAm` n'est pas réécrit", () => {
    const une = kontoUmstellen(konto(), MA, "2026-11-17T06:00:00Z");
    expect(kontoUmstellen(une, MA, "2026-11-18T09:00:00Z"), "le second passage ne fait rien").toBe(null);
    expect(une.convertiAm, "donc la date du premier passage tient").toBe("2026-11-17T06:00:00Z");
  });
  it("㉒ sans `tageListe`, AUCUNE conversion — le compte garde son unité", () => {
    expect(kontoUmstellen({ jahr: 2026, genommen: 7, gebuchteAntraege: {} }, MA)).toBe(null);
  });
  it("⑮ ㉓ une année CLOSE ne bouge jamais", () => {
    const k = konto({ genommenJahre: { 2025: 11, 2024: 9 } });
    const avant = JSON.stringify(k.genommenJahre);
    const neu = kontoUmstellen(k, MA, "2026-11-17T06:00:00Z");
    expect(JSON.stringify(neu.genommenJahre), "à l'octet").toBe(avant);
  });
  it("tout le reste du compte est recopié tel quel", () => {
    const k = kontoUmstellen(konto({ uebertrag: 2, anspruchAm: "2026-03-01" }), MA, "2026-11-17T06:00:00Z");
    expect(k.jahr).toBe(2026);
    expect(k.uebertrag).toBe(2);
    expect(k.anspruchAm).toBe("2026-03-01");
    expect(k.gebuchteAntraege.a1.tageListe, "le procès-verbal des demandes n'est pas réécrit").toEqual(SEMAINE);
  });
});

// ------------------------------------------------------------
//  ㉘ L'ANNÉE DU COMPTE ET LE COMPTE MIXTE (M5 b46b, sondes de paiea39-r).
//
//  Trois défauts prouvés sur la première version de la mesure, et ils allaient
//  tous les trois dans le sens DÉFAVORABLE à la personne :
//   2a — une demande d'une année CLOSE était recomptée, et son écart retombait
//        sur le solde de l'année en cours ;
//   2b — une demande à cheval sur le 31.12 comptait aussi ses jours de janvier,
//        qui attendent pourtant dans `genommenJahre` de l'année suivante ;
//   2c — le recompte REMPLAÇAIT `genommen`, et effaçait donc en silence ce qui
//        avait été saisi à la main ou posé sans demande datée.
//
//  La formule retenue : neu = alt − (les jours datés de l'année du compte, tels
//  qu'ils ont été réservés) + (les mêmes jours, en jours de la personne).
//  Un seul filtre d'année règle 2a et 2b.
// ------------------------------------------------------------
describe("P1 P54 (d2) · ㉘ l'année du compte, et le compte mixte", () => {
  it("2a · une demande d'une année CLOSE ne se recompte pas", () => {
    //  Le compte est celui de 2026 ; la demande est de décembre 2025.
    const k = { jahr: 2026, anspruch: "", genommen: 4, uebertrag: 0,
      gebuchteAntraege: { vieux: { tage: 4, tageListe: ["2025-12-01", "2025-12-02", "2025-12-03", "2025-12-04"] } } };
    const m = kontoMessen(k, MA);
    expect(m.datiert, "rien de daté ne tombe dans l'année du compte").toBe(0);
    expect(m.neu, "le solde de 2026 ne bouge pas d'un jour").toBe(4);
    expect(m.abweichung).toBe(0);
  });

  it("2b · une demande à cheval sur le 31.12 ne compte que ses jours de l'année du compte", () => {
    //  Lun 28.12.2026 → ven 01.01.2027. Les jours de janvier attendent dans
    //  `genommenJahre[2027]` et ne regardent pas ce compte-ci.
    const k = { jahr: 2026, anspruch: "", genommen: 3, uebertrag: 0, genommenJahre: { 2027: 1 },
      gebuchteAntraege: { pont: { tage: 4, tageListe: ["2026-12-28", "2026-12-29", "2026-12-30", "2027-01-01"] } } };
    const m = kontoMessen(k, MA);
    expect(m.datiert, "trois jours de 2026, pas quatre").toBe(3);
    //  28, 29, 30 déc. 2026 = lundi, mardi, mercredi : tous travaillés par MA.
    expect(m.neu, "et le recompte ne touche que ces trois-là").toBe(3);
    expect(kontoUmstellen(k, MA, "2026-11-17T06:00:00Z").genommenJahre, "l'année suivante est intacte").toEqual({ 2027: 1 });
  });

  it("2c · le compte MIXTE garde sa part non datée — elle n'est pas effacée", () => {
    //  5 jours au compte : la semaine datée (5 lun–ven) plus 3 jours saisis à
    //  la main ; MA n'en travaille que trois.
    const k = konto({ genommen: 8 });
    const m = kontoMessen(k, MA);
    expect(m.datiert, "ce que la demande datée a coûté").toBe(5);
    expect(m.neu, "8 − 5 + 3 : les trois jours saisis à la main restent").toBe(6);
    expect(m.abweichung).toBe(-2);
    expect(kontoUmstellen(k, MA, "2026-11-17T06:00:00Z").genommen).toBe(6);
  });

  it("2c · un compte INCOHÉRENT n'est pas converti, et il se voit", () => {
    //  Le solde est plus petit que ce que ses propres demandes datées ont
    //  coûté : on ne devine pas d'où vient la différence.
    const k = konto({ genommen: 2 });
    const m = kontoMessen(k, MA);
    expect(m.umstellbar).toBe(false);
    expect(m.grund).toBe(GRUND_UNSTIMMIG);
    expect(m.neu, "rien n'est proposé").toBe(2);
    expect(kontoUmstellen(k, MA, "2026-11-17T06:00:00Z"), "et rien n'est écrit").toBe(null);
    expect(umstellungMessen({ mitarbeiter: [MA], urlaubKonto: { "ma-1": k } }).unstimmig, "la mesure le compte à part").toBe(1);
  });

  it("le coût d'une entrée se lit comme elle a été réservée — demi-journées comprises", () => {
    expect(eintragAltZaehlen({ tageListe: SEMAINE }, 2026)).toBe(5);
    expect(eintragAltZaehlen({ tageListe: SEMAINE, halb: true }, 2026)).toBe(2.5);
    expect(eintragAltZaehlen({ tageListe: SEMAINE }, 2027), "une autre année : rien").toBe(0);
    expect(eintragAltZaehlen({ tage: 3 }, 2026), "sans liste, rien à lire").toBe(null);
    expect(eintragNeuZaehlen({ tageListe: SEMAINE, halb: true }, MA, 2026), "trois jours travaillés, à demi").toBe(1.5);
  });

  it("2d · LE SAMEDI DES ANCIENNES DEMANDES : le recompte est un MINORANT, et c'est voulu", () => {
    //  Une ancienne demande n'a jamais pu contenir de samedi — la porte d'hier
    //  le refusait. Le recompte ne peut donc pas en trouver : il rend au plus
    //  ce qui a été réservé, jamais plus. L'écart est FAVORABLE à la personne,
    //  et M5 a tranché : pas de correction (b46b, 2d). Écrit ici pour que
    //  personne ne le reprenne pour un défaut.
    const SA = { jahr: 2026, anspruch: "", genommen: 5, uebertrag: 0,
      gebuchteAntraege: { a1: { tage: 5, tageListe: SEMAINE } } };
    const MA_SA = { ...MA, arbeitstage: [2, 6] };   // mardi et samedi
    const m = kontoMessen(SA, MA_SA);
    expect(m.neu, "un seul jour de cette semaine est travaillé : le mardi").toBe(1);
    expect(m.neu <= m.alt, "jamais plus que ce qui a été réservé").toBe(true);
  });
});
