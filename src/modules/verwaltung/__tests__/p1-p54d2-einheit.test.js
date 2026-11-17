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
  eintragNeuZaehlen, kontoEinheit, kontoFolgtPerson, kontoLeer, kontoMessen, kontoUmstellen, umstellungMessen,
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
