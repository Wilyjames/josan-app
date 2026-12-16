// V2 · R-C — bancs des ressources (L2). Données ENTIÈREMENT fictives (sites A, B, C ; personnes P-…). Aucun nom réel.
// À lancer sous TZ=UTC ET TZ=Europe/Berlin : les résultats doivent être identiques (le temps est en minutes epoch,
// les jours et nuits sont calculés en Europe/Berlin par le kern (via kernBruecke.js), jamais par le fuseau de la machine).
import { describe, it, expect } from "vitest";
import { fahrzeugePruefen } from "../fahrzeug.js";
import { bettenPruefen } from "../betten.js";
import { materialPruefen, postenGruppieren } from "../material.js";
import { bueroPruefen } from "../buero.js";
import { ressourcenPruefen, V2_RESSOURCEN_SCHALTER, v2RessourcenAn } from "../index.js";
import { berlinMinuten, tagVon as berlinTag, nachtSegment, tagSegment, verdikt, ZUSTAND, aufenthaltNaechte as naechteZwischen } from "../kernBruecke.js";
import { suchLinks, suchFiche } from "../../../unterkunft/entscheidung.js";
import { planProjizieren } from "../../../tagesbericht/vertretungQuelle.js";

// Lundi 14.12.2026 22:00 → mardi 15.12.2026 06:00, Berlin (concept ch. 09).
const NACHT = { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") };
const fz = (id, eig = {}, verfuegbar = [{ von: 0, bis: 9e12 }]) => ({ typ: "fahrzeug", id, verfuegbar, eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 2, ...eig } });
const fahrer = (id) => [{ personId: id, fuehrerschein: "gueltig" }];
const Q = { fuehrerscheine: "gelesen" };

describe("kern via kernBruecke — le temps en Europe/Berlin, quel que soit TZ", () => {
  it("22:00 Berlin en hiver = 21:00 UTC ; la durée d'une nuit de poste vaut 8 Std.", () => {
    expect(new Date(NACHT.von * 60000).toISOString()).toBe("2026-12-14T21:00:00.000Z");
    expect(NACHT.bis - NACHT.von).toBe(480);
    expect(berlinTag(NACHT.von)).toBe("2026-12-14");
    expect(berlinTag(NACHT.bis)).toBe("2026-12-15");
  });
  it("changements d'heure : le jour local fait 23 Std. en mars, 25 Std. en octobre", () => {
    const m = tagSegment("2026-03-29"), o = tagSegment("2026-10-25");
    expect(m.bis - m.von).toBe(23 * 60);
    expect(o.bis - o.von).toBe(25 * 60);
    expect(new Date(berlinMinuten("2026-07-01", "22:00") * 60000).toISOString()).toBe("2026-07-01T20:00:00.000Z");
  });
  it("Nacht(D) du kern = [D 18:00, D+1 06:00) ; [arrivée, départ) exclut le départ", () => {
    const a = nachtSegment("2026-12-15"), b = nachtSegment("2026-12-16");
    expect(a.bis - a.von).toBe(12 * 60);
    expect(a.bis).toBeLessThan(b.von);
    expect(naechteZwischen("2026-12-15", "2026-12-16")).toEqual(["2026-12-15"]);
  });
  it("règle 1 (kern) : « bereit » interdit si une source n'est pas lue ; id stable", () => {
    const v = verdikt({ engagementId: "E", segment: NACHT, domaene: "x", zustand: ZUSTAND.BEREIT, quellen: { a: "nicht gelesen" } });
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.gruende.some((g) => g.code === "QUELLE_NICHT_GELESEN")).toBe(true);
    expect(v.kopie).toBe(true);
    expect(verdikt({ engagementId: "E", segment: NACHT, domaene: "x", zustand: "bereit" }).id).toBe(v.id);
  });
});

describe("Fahrzeuge — intervalle complet, panne, réserve, places, conducteur", () => {
  it("un véhicule libre à 22:00 mais pas jusqu'à 06:00 n'est pas admissible", () => {
    const teil = fz("V1", {}, [{ von: NACHT.von - 60, bis: NACHT.von + 120 }]);
    const r = fahrzeugePruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: fahrer("P1") }], fahrzeuge: [teil], quellen: Q });
    expect(r.verdikte[0].zustand).toBe("nicht_moeglich");
    expect(r.verdikte[0].gruende.map((g) => g.code)).toContain("FZ_NICHT_GANZ");
  });
  it("même véhicule demandé par deux sites aux mêmes heures : un seul l'obtient (R08)", () => {
    const r = fahrzeugePruefen({ bedarfe: [
      { engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: fahrer("P1") },
      { engagementId: "B", baustelle: "B", segment: NACHT, personen: 2, fahrer: fahrer("P2") }], fahrzeuge: [fz("V1")], quellen: Q });
    expect(r.verdikte.map((v) => v.zustand).sort()).toEqual(["bereit", "nicht_moeglich"]);
    expect(r.zuteilungen).toHaveLength(1);
    expect(r.verdikte.find((v) => v.zustand === "nicht_moeglich").gruende[0].code).toBe("FZ_ALLE_VERGEBEN");
  });
  it("places : quatre personnes ne tiennent pas dans deux places ; places inconnues = à confirmer", () => {
    const b = [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 4, fahrer: fahrer("P1") }];
    expect(fahrzeugePruefen({ bedarfe: b, fahrzeuge: [fz("V1")], quellen: Q }).verdikte[0].zustand).toBe("nicht_moeglich");
    expect(fahrzeugePruefen({ bedarfe: b, fahrzeuge: [fz("V1", { sitze: null })], quellen: Q }).verdikte[0].zustand).toBe("zu_bestaetigen");
  });
  it("conducteur absent : toute l'équipe est empêchée, même avec un véhicule libre (R09)", () => {
    const r = fahrzeugePruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: [{ personId: "P1", fuehrerschein: "ungueltig" }] }], fahrzeuge: [fz("V1")], quellen: Q });
    expect(r.verdikte[0].zustand).toBe("nicht_moeglich");
    expect(r.verdikte[0].fehlend).toEqual([{ funktion: "fahrer", segment: NACHT, anzahl: 1 }]);
    expect(r.verdikte[0].betroffenePersonen).toBe(2);
  });
  it("Zuordnung existante à un autre engagement le même jour : véhicule pris ; à un membre de l'équipe : non", () => {
    const belegt = [{ ressourceId: "V1", engagementId: "fuhrpark-zuordnung:1", personId: "P9", segment: tagSegment("2026-12-14") }];
    const b = (ids) => [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: fahrer("P1"), personIds: ids }];
    expect(fahrzeugePruefen({ bedarfe: b(["P1"]), fahrzeuge: [fz("V1")], belegt, quellen: Q }).verdikte[0].zustand).toBe("nicht_moeglich");
    expect(fahrzeugePruefen({ bedarfe: b(["P1", "P9"]), fahrzeuge: [fz("V1")], belegt, quellen: Q }).verdikte[0].zustand).toBe("bereit");
  });
  it("source des véhicules non lue : jamais « bereit », « Daten fehlen »", () => {
    const v = fahrzeugePruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: fahrer("P1") }], fahrzeuge: null, quellen: Q }).verdikte[0];
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.quellen.fahrzeuge).toBe("nicht gelesen");
    expect(v.gruende.some((g) => g.code === "QUELLE_NICHT_GELESEN")).toBe(true);
  });
});

// ------------------------------------------------------------------ la crise du chapitre 09
const krise = ({ ohneVL = false, vrAus = false } = {}) => {
  const fahrzeuge = [
    fz("V-A", { zulaessigFuer: ["A"] }),
    fz("V-B", { status: "werkstatt", zulaessigFuer: ["B"] }),   // en panne
    fz("V-R", { reserve: true, zulaessigFuer: ["B", "C"], ...(vrAus ? { status: "werkstatt" } : {}) }),
    ...(ohneVL ? [] : [fz("V-L", { extern: true, zulaessigFuer: ["C"] })]),
  ];
  const bedarfe = [
    // C (proposition) est donné EN PREMIER : les engagements fermes A et B doivent tout de même passer avant
    { engagementId: "C", baustelle: "C", segment: NACHT, personen: 2, fahrer: fahrer("R-C") },
    { engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: fahrer("R-A"), geschuetzt: true },
    { engagementId: "B", baustelle: "B", segment: NACHT, personen: 2, fahrer: fahrer("R-B"), geschuetzt: true },
  ];
  return { fahrzeuge, bedarfe };
};
const unterkuenfteC = [{ id: "H-C", name: "Haus C", baustelle: "C", plaetze: 1, status: "Aktiv",
  belegungen: [{ id: "b1", maId: "R-C", name: "R-C", von: "2026-12-15", bis: "2026-12-15", bett: "B1" }] }];
const bettBedarfC = { engagementId: "C", baustelle: "C", ort: "Ort C", naechte: ["2026-12-15"], personen: [{ personId: "R-C" }, { personId: "S2" }] };

describe("Banc crise ch. 09 — une panne et un lit manquant", () => {
  it("A garde V-A, B prend la réserve V-R (V-B en panne), C n'a que la location : à confirmer", () => {
    const r = fahrzeugePruefen({ ...krise(), quellen: Q });
    const v = Object.fromEntries(r.verdikte.map((x) => [x.engagementId, x]));
    expect(v.A.zustand).toBe("bereit"); expect(v.A.fahrzeugId).toBe("V-A");
    expect(v.B.zustand).toBe("bereit"); expect(v.B.fahrzeugId).toBe("V-R");
    expect(v.B.gruende.map((g) => g.code)).toContain("FZ_RESERVE");
    expect(v.C.zustand).toBe("zu_bestaetigen"); expect(v.C.fahrzeugId).toBe("V-L");
    expect(v.C.gruende.map((g) => g.code)).toContain("FZ_EXTERN");
  });
  it("le lit de C : 1 sur 2 prouvé, verdict « zu_bestaetigen », tâche de recherche avec les liens existants", () => {
    const v = bettenPruefen({ bedarfe: [bettBedarfC], unterkuenfte: unterkuenfteC, werkzeuge: { suchLinks, suchFiche } }).verdikte[0];
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.personenNaechte).toMatchObject({ soll: 2, nachgewiesen: 1, fehlt: 1 });
    expect(v.fehlend).toEqual([{ typ: "bett", segment: nachtSegment("2026-12-15"), anzahl: 1 }]);
    expect(v.suche).toHaveLength(1);
    expect(v.suche[0]).toMatchObject({ anreise: "2026-12-15", abreise: "2026-12-16", personen: 1, bucht: false, externeSuche: "aus" });
    expect(v.suche[0].links.map((l) => l.key)).toEqual(["booking", "airbnb"]);
    expect(v.suche[0].fiche).toContain("Anreise: 2026-12-15");
  });
  it("ensemble : A et B prêts, C à confirmer (location + lit) — aucune réservation, copie seulement", () => {
    const g = ressourcenPruefen({ fahrzeug: { ...krise(), quellen: Q }, betten: { bedarfe: [bettBedarfC], unterkuenfte: unterkuenfteC, werkzeuge: { suchLinks, suchFiche } } });
    expect(g.jeEngagement).toEqual({ C: "zu_bestaetigen", A: "bereit", B: "bereit" });
    expect(g.verdikte.every((v) => v.kopie === true)).toBe(true);
  });
  it("la location disparaît : V-R reste à B, C n'a plus de mobilité (9.4)", () => {
    const v = Object.fromEntries(fahrzeugePruefen({ ...krise({ ohneVL: true }), quellen: Q }).verdikte.map((x) => [x.engagementId, x]));
    expect(v.B.fahrzeugId).toBe("V-R");
    expect(v.C.zustand).toBe("nicht_moeglich");
  });
  it("V-R indisponible : B perd sa solution, V-L n'est admissible que pour C (9.4)", () => {
    const v = Object.fromEntries(fahrzeugePruefen({ ...krise({ vrAus: true }), quellen: Q }).verdikte.map((x) => [x.engagementId, x]));
    expect(v.A.zustand).toBe("bereit");
    expect(v.B.zustand).toBe("nicht_moeglich");
    expect(v.C.fahrzeugId).toBe("V-L");
  });
  it("l'ordre des entrées ne change pas le résultat (R02)", () => {
    const k = krise();
    const a = fahrzeugePruefen({ ...k, quellen: Q }).verdikte.map((v) => [v.engagementId, v.zustand, v.fahrzeugId]).sort();
    const b = fahrzeugePruefen({ fahrzeuge: [...k.fahrzeuge].reverse(), bedarfe: [...k.bedarfe].reverse(), quellen: Q }).verdikte.map((v) => [v.engagementId, v.zustand, v.fahrzeugId]).sort();
    expect(b).toEqual(a);
  });
});

describe("Betten — nuit par nuit (R06, R42, R43)", () => {
  const haus = (belegungen, plaetze = 4) => [{ id: "H1", name: "Haus 1", baustelle: "A", plaetze, status: "Aktiv", belegungen }];
  const fuenf = { anreise: "2026-12-14", abreise: "2026-12-19" };
  it("R42 : une nuit réservée sur cinq : 1/5, quatre à traiter — une nuit ne valide jamais le séjour", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", ...fuenf, personen: [{ personId: "P1" }] }],
      unterkuenfte: haus([{ id: "b", maId: "P1", von: "2026-12-14", bis: "2026-12-14" }], 1) }).verdikte[0];
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.personenNaechte).toMatchObject({ soll: 5, nachgewiesen: 1, offen: 4 });
  });
  it("R42 : un séjour qui finit la veille de l'arrivée ne couvre rien", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", ...fuenf, personen: [{ personId: "P1" }] }],
      unterkuenfte: haus([{ id: "b", maId: "P1", von: "2026-12-10", bis: "2026-12-13" }], 1) }).verdikte[0];
    expect(v.personenNaechte.nachgewiesen).toBe(0);
  });
  it("R06 : quatre personnes, cinq nuits, une nuitée prouvée : 20 nécessaires, 1 couverte, 19 à traiter", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", ...fuenf, personen: ["P1", "P2", "P3", "P4"].map((personId) => ({ personId })) }],
      unterkuenfte: haus([{ id: "b", maId: "P1", von: "2026-12-14", bis: "2026-12-14" }], 1), werkzeuge: { suchLinks, suchFiche } }).verdikte[0];
    expect(v.personenNaechte).toMatchObject({ soll: 20, nachgewiesen: 1, offen: 19 });
    expect(v.fehlend.reduce((s, f) => s + f.anzahl, 0)).toBe(19);
    // le lit libre des nuits 15–18 est une CAPACITÉ (à confirmer), pas une recherche ; il manque 3 lits chaque nuit
    expect(v.personenNaechte).toMatchObject({ kapazitaet: 4, fehlt: 15 });
    expect(v.suche[0]).toMatchObject({ anreise: "2026-12-14", abreise: "2026-12-19", naechte: 5, personen: 3 });
  });
  it("une seule nuit isolée au milieu du séjour : prouvée elle seule, les autres restent ouvertes", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", ...fuenf, personen: [{ personId: "P1" }] }],
      unterkuenfte: haus([{ id: "b", maId: "P1", von: "2026-12-16", bis: "2026-12-16" }, { id: "c", maId: "P9", von: "2026-12-14", bis: "2026-12-15" },
        { id: "d", maId: "P9", von: "2026-12-17", bis: "2026-12-18" }], 1), werkzeuge: { suchLinks, suchFiche } }).verdikte[0];
    expect(v.naechte.map((n) => n.nachgewiesen)).toEqual([0, 0, 1, 0, 0]);
    expect(v.suche.map((s) => [s.anreise, s.abreise])).toEqual([["2026-12-14", "2026-12-16"], ["2026-12-17", "2026-12-19"]]);
  });
  it("R43 : deux occupants sur le même lit la même nuit : aucun des deux n'est prouvé ; une maison au statut beendet ne compte pas", () => {
    const v = bettenPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", naechte: ["2026-12-15"], personen: [{ personId: "P1" }, { personId: "P2" }] }],
      unterkuenfte: [...haus([{ id: "1", maId: "P1", von: "2026-12-15", bis: "2026-12-15", bett: "B1" }, { id: "2", maId: "P2", von: "2026-12-15", bis: "2026-12-15", bett: "b1" }], 2),
        { id: "H2", name: "Haus 2", baustelle: "A", plaetze: 5, status: "Beendet", belegungen: [] }] }).verdikte[0];
    expect(v.personenNaechte.nachgewiesen).toBe(0);
    expect(v.gruende.map((g) => g.code)).toContain("BETT_DOPPELT");
  });
  it("une place libre n'est pas une preuve ; deux chantiers ne prennent pas la même place", () => {
    const r = bettenPruefen({ bedarfe: [
      { engagementId: "A1", baustelle: "A", naechte: ["2026-12-15"], personen: [{ personId: "P1" }], geschuetzt: true },
      { engagementId: "A2", baustelle: "A", naechte: ["2026-12-15"], personen: [{ personId: "P2" }] }],
    unterkuenfte: haus([], 1) });
    const v = Object.fromEntries(r.verdikte.map((x) => [x.engagementId, x]));
    expect(v.A1.zustand).toBe("zu_bestaetigen"); expect(v.A1.personenNaechte.kapazitaet).toBe(1);
    expect(v.A2.personenNaechte).toMatchObject({ kapazitaet: 0, fehlt: 1 });
  });
  it("toutes les nuits prouvées : « bereit » ; Unterkünfte non lues : jamais « bereit »", () => {
    const b = [{ engagementId: "A", baustelle: "A", naechte: ["2026-12-15", "2026-12-16"], personen: [{ personId: "P1" }] }];
    const u = haus([{ id: "b", maId: "P1", von: "2026-12-15", bis: "2026-12-16" }], 1);
    expect(bettenPruefen({ bedarfe: b, unterkuenfte: u }).verdikte[0].zustand).toBe("bereit");
    expect(bettenPruefen({ bedarfe: b, unterkuenfte: null }).verdikte[0].zustand).toBe("zu_bestaetigen");
  });
});

describe("Material — par article, lieu et intervalle (R48, double stock, R49)", () => {
  const funk = (imLager, jeBaustelle = {}) => [{ id: "F", name: "Funkgerät", imLager, jeBaustelle }];
  it("R48 : deux lignes « Funkgerät: 2 » pour un stock de 2 : demande 4, manque 2, doublon à confirmer", () => {
    const v = materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }, { name: "funkgerät ", menge: "2" }] }], artikel: funk(2) }).verdikte[0];
    expect(v.fehlend).toEqual([{ typ: "artikel", artikelId: "F", segment: NACHT, anzahl: 2 }]);
    expect(v.gruende.map((g) => g.code)).toEqual(expect.arrayContaining(["MAT_DOPPELT", "MAT_FEHLT"]));
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.positionen[0]).toMatchObject({ menge: 4, zeilen: 2, fehlt: 2 });
  });
  it("R48 : la même ligne retransmise (même identifiant) compte une fois : besoin 2, aucun manque", () => {
    const v = materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ zeilenId: "z1", name: "Funkgerät", menge: 2 }, { zeilenId: "z1", name: "Funkgerät", menge: 2 }] }], artikel: funk(2) }).verdikte[0];
    expect(v.zustand).toBe("bereit");
    expect(v.fehlend).toEqual([]);
  });
  it("double stock : deux chantiers, mêmes heures, stock 2 — le protégé l'a, l'autre manque 2 ; nuits différentes : les deux", () => {
    const b = (segB) => [
      { engagementId: "B", baustelle: "B", segment: segB, posten: [{ name: "Funkgerät", menge: 2 }] },
      { engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }], geschuetzt: true }];
    const gleich = Object.fromEntries(materialPruefen({ bedarfe: b(NACHT), artikel: funk(2) }).verdikte.map((v) => [v.engagementId, v]));
    expect(gleich.A.zustand).toBe("bereit");
    expect(gleich.B.zustand).toBe("nicht_moeglich");
    expect(gleich.B.fehlend[0].anzahl).toBe(2);
    const morgen = { von: NACHT.von + 1440, bis: NACHT.bis + 1440 };
    expect(materialPruefen({ bedarfe: b(morgen), artikel: funk(2) }).verdikte.map((v) => v.zustand)).toEqual(["bereit", "bereit"]);
  });
  it("chevauchement partiel : le stock est compté par morceau d'intervalle, jamais deux fois", () => {
    const r = materialPruefen({ bedarfe: [
      { engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }], geschuetzt: true },
      { engagementId: "B", baustelle: "B", segment: { von: NACHT.bis - 60, bis: NACHT.bis + 300 }, posten: [{ name: "Funkgerät", menge: 1 }] }], artikel: funk(2) });
    const v = Object.fromEntries(r.verdikte.map((x) => [x.engagementId, x]));
    expect(v.B.zustand).toBe("nicht_moeglich");   // la dernière heure de A prend les deux
    expect(v.B.fehlend[0].anzahl).toBe(1);
  });
  it("réservations du plan ailleurs : elles réduisent le Lager sur leur jour", () => {
    const res = [{ artikelId: "F", menge: 1, segment: tagSegment("2026-12-14"), baustelle: "X", engagementId: "plan:0:0:0" }];
    const v = materialPruefen({ bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }] }], artikel: funk(2), reservierungen: res }).verdikte[0];
    expect(v.zustand).toBe("nicht_moeglich");
    expect(v.fehlend[0].anzahl).toBe(1);
  });
  it("R49 : les pièces manquantes sont sur une autre Baustelle — transfert non lisible : à confirmer ; déjà sur place : comptées", () => {
    const b = [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }] }];
    expect(materialPruefen({ bedarfe: b, artikel: funk(0, { B: 2 }) }).verdikte[0].zustand).toBe("zu_bestaetigen");
    expect(materialPruefen({ bedarfe: b, artikel: funk(0, { a: 2 }) }).verdikte[0].zustand).toBe("bereit");
  });
  it("article inconnu ou quantité non dite : à confirmer ; stock non lu : jamais « bereit »", () => {
    expect(postenGruppieren([{ name: "X", menge: null }, { name: "x", menge: 1 }], [])[0].menge).toBe(null);
    const b = [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Unbekannt", menge: 1 }] }];
    expect(materialPruefen({ bedarfe: b, artikel: funk(2) }).verdikte[0].zustand).toBe("zu_bestaetigen");
    expect(materialPruefen({ bedarfe: b, artikel: null }).verdikte[0].zustand).toBe("zu_bestaetigen");
  });
});

describe("Büro — titulaire et suppléant à la date", () => {
  const roh = {
    von: "2026-12-14", bis: "2026-12-18",
    funktionen: [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "fuhrpark", name: "Fuhrpark" }, { id: "material", name: "Material" }],
    tage: [
      { funktion_id: "einsatzleitung", datum: "2026-12-14", traeger: "prof-1", art: "haupt", werktag: true },
      { funktion_id: "einsatzleitung", datum: "2026-12-15", traeger: "prof-2", art: "vertretung", rang: 1, werktag: true },
      { funktion_id: "fuhrpark", datum: "2026-12-15", traeger: null, art: "ungedeckt", werktag: true },
      { funktion_id: "material", datum: "2026-12-15", traeger: "prof-3", art: "haupt", konflikt: true, werktag: true },
    ],
    fenster: [{ id: "f1", profil_id: "prof-1", von: "2026-12-15", bis: "2026-12-16", quelle: "selbst" }],
    raenge: [{ funktion_id: "einsatzleitung", profil_id: "prof-2", rang: 1 }, { funktion_id: "einsatzleitung", profil_id: "prof-4", rang: 2 }],
  };
  const plan = planProjizieren(roh, { heute: "2026-12-14" });
  it("titulaire présent → bereit ; absent et suppléant rang 1 → bereit en Vertretung", () => {
    expect(bueroPruefen({ funktionId: "einsatzleitung", datum: "2026-12-14", plan }).zustand).toBe("bereit");
    const v = bueroPruefen({ funktionId: "einsatzleitung", datum: "2026-12-15", plan });
    expect(v.zustand).toBe("bereit");
    expect(v.gruende[0].code).toBe("BUERO_VERTRETEN");
    expect(v.vertreter.map((x) => x.rang)).toEqual([1, 2]);
    expect(v.abwesend).toEqual(["prof-1"]);
  });
  it("personne ne tient → nicht_moeglich ; deux titulaires non partagés → à confirmer ; jour sans cellule → Daten fehlen", () => {
    expect(bueroPruefen({ funktionId: "fuhrpark", datum: "2026-12-15", plan }).zustand).toBe("nicht_moeglich");
    expect(bueroPruefen({ funktionId: "material", datum: "2026-12-15", plan }).zustand).toBe("zu_bestaetigen");
    const leer = bueroPruefen({ funktionId: "fuhrpark", datum: "2026-12-17", plan });
    expect(leer.zustand).toBe("zu_bestaetigen");
    expect(leer.gruende[0].text).toContain("Daten fehlen");
    expect(bueroPruefen({ funktionId: "fuhrpark", datum: "2026-12-15", plan: null }).zustand).toBe("zu_bestaetigen");
  });
  it("aucune donnée privée : ni motif ni nom, seulement des identifiants de profil", () => {
    const s = JSON.stringify(bueroPruefen({ funktionId: "einsatzleitung", datum: "2026-12-15", plan }));
    expect(s).not.toMatch(/krank|urlaub|grund/i);
  });
});

describe("Clé et textes", () => {
  it("la clé est concept:v2_ressourcen_1216 et AUS sans carte", () => {
    expect(V2_RESSOURCEN_SCHALTER).toBe("concept:v2_ressourcen_1216");
    expect(v2RessourcenAn()).toBe(false);
  });
  it("textes allemands : jamais « h » pour des heures, jamais un faux 0 pour une source non lue", () => {
    const g = ressourcenPruefen({ fahrzeug: { bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, personen: 2, fahrer: fahrer("P1") }], fahrzeuge: null },
      betten: { bedarfe: [bettBedarfC], unterkuenfte: null }, material: { bedarfe: [{ engagementId: "A", baustelle: "A", segment: NACHT, posten: [{ name: "Funkgerät", menge: 2 }] }], artikel: null } });
    for (const v of g.verdikte) {
      expect(v.zustand).not.toBe("bereit");
      for (const gr of v.gruende) expect(gr.text).not.toMatch(/\d\s?h\b/);
    }
  });
});
