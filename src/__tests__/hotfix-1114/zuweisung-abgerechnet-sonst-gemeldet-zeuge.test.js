// ============================================================
//  TÉMOIN 14.11.2026 (règle du propriétaire, M4 lcgf 23:17Z ; OUI M4 abv4 23:24Z)
//  « abgerechnet als » VIDE = LA MÊME PERSONNE que gemeldet.
//
//  Unterkunft, voiture et Tankgeld suivent le NOM EFFECTIF : abgerechnet s'il
//  est rempli, sinon gemeldet ; l'ID suit le même choix (abMaId, sinon maId).
//  La Doppelschicht se juge sur gemeldet.
//
//  CE BANC EST VERT SUR LE GEL 40 (@5fc8653fd6) : le code y tient déjà la
//  règle (constat 23:22Z, fichier:ligne). Il n'a pas pu naître rouge ; il est
//  prouvé par MUTATION (un repli remplacé par `pd.gemeldet` → rouge), mesure
//  dans le RENDU. Il protège la règle pour la suite.
//   (a) abgerechnet rempli et différent → abgerechnet, nom ET id ;
//   (b) abgerechnet vide → gemeldet (nom et maId) ;
//   (c) Doppelschicht → gemeldet.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planImKw } from "../../modules/unterkunft/kwBelegung.js";
import { faelleAusPlan } from "../../modules/unterkunft/pruefung.js";
import { planEintraegeAb } from "../../modules/unterkunft/glocken.js";
import { planTageAufBaustelle } from "../../modules/unterkunft/tankgeld.js";
import { gegenstandsloseAnfragen } from "../../modules/kraftstoff/logic.js";
import { autoZeilen } from "../../modules/fuhrpark/planBedarf.js";
import { planEintraegeAm } from "../../modules/fahrgemeinschaft/logic.js";
import { kwVon } from "../../modules/gemeinsam/modulNavigation.js";
import { computeWeek } from "../../lib/woche.js";

const MONTAG = "2026-11-16T00:00:00";
const TAG = "2026-11-16";
const BST = "Probe-Baustelle";
const GM = "Probe-Gemeldet-Als", AB = "Probe-Abgerechnet-Als", NUR = "Probe-Nur-Gemeldet";
const LEER = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const reihe = (z) => ({ perDay: [z, LEER, LEER, LEER, LEER, LEER, LEER] });
const woche = (pers) => ({
  tag: "KW47", monday: MONTAG,
  blocks: [{ titles: [BST, "", "", "", "", "", ""],
    days: Array.from({ length: 7 }, () => ({ status: "", uhrzeit: "07:00-16:00" })),
    addr: "Probestraße 1, 55232 Alzey", pers }],
});
// rangée 0 : (a) deux noms, deux ids ; rangée 1 : (b) abgerechnet vide
const WEEKS = [woche([
  reihe({ funktion: "Helfer", gemeldet: GM, maId: "id-gm", abgerechnet: AB, abMaId: "id-ab", auto: "X" }),
  reihe({ funktion: "Helfer", gemeldet: NUR, maId: "id-nur", abgerechnet: "", auto: "X" }),
])];
const MA = [GM, AB, NUR].map((name, i) => ({ id: `ma-${i}`, name, start: "Probeweg 2, 10115 Berlin" }));
const namen = (l) => l.map((x) => x.name || x.mitarbeiterName).sort();
const ERWARTET = [AB, NUR].sort();

describe("TÉMOIN · nom effectif : abgerechnet s'il est rempli, sinon gemeldet", () => {
  it("Unterkunft · KW-Belegung (planImKw)", () => {
    expect(namen(planImKw(WEEKS, kwVon(new Date(MONTAG))))).toEqual(ERWARTET);
  });
  it("Unterkunft · Prüfung (faelleAusPlan)", () => {
    expect(namen(faelleAusPlan({ weeks: WEEKS, mitarbeiter: MA, heute: "2026-11-01", jetzt: new Date("2026-11-01T12:00:00") }))).toEqual(ERWARTET);
  });
  it("Unterkunft · Glocken (planEintraegeAb)", () => {
    expect(namen(planEintraegeAb(WEEKS, MA, "2026-11-01")[BST])).toEqual(ERWARTET);
  });
  it("Tankgeld · planTageAufBaustelle : (a) abgerechnet, jamais gemeldet ; (b) vide → gemeldet", () => {
    expect(planTageAufBaustelle({ weeks: WEEKS, maName: AB, baustelle: BST }).tage).toEqual([TAG]);
    expect(planTageAufBaustelle({ weeks: WEEKS, maName: GM, baustelle: BST }).tage).toEqual([]);
    expect(planTageAufBaustelle({ weeks: WEEKS, maName: NUR, baustelle: BST }).tage).toEqual([TAG]);
  });
  it("Tankgeld · gegenstandsloseAnfragen : seule l'Anfrage au nom de gemeldet d'une case (a) tombe", () => {
    const a = (id, name, pi) => ({ id, name, schichtId: `KW47_0_0_${pi}`, status: "eingereicht" });
    const g = gegenstandsloseAnfragen({ weeks: WEEKS, anfragen: [a("x-ab", AB, 0), a("x-gm", GM, 0), a("x-nur", NUR, 1)] });
    expect(g.map((x) => [x.anfrage.id, x.grund])).toEqual([["x-gm", "nicht_erschienen"]]);
  });
  it("Voiture · autoZeilen et planEintraegeAm : nom ET id effectifs", () => {
    const paare = (l) => l.map((x) => [x.name, x.maId || ""]).sort();
    const soll = [[AB, "id-ab"], [NUR, "id-nur"]].sort();
    expect(paare(autoZeilen({ weeks: WEEKS, stammdaten: {} }))).toEqual(soll);
    expect(paare(planEintraegeAm(WEEKS, TAG))).toEqual(soll);
    expect(JSON.stringify([autoZeilen({ weeks: WEEKS, stammdaten: {} }), planEintraegeAm(WEEKS, TAG)]).includes("id-gm")).toBe(false);
  });
  it("(c) Doppelschicht : se juge sur gemeldet, même si abgerechnet dit autre chose", () => {
    const dw = woche([
      reihe({ funktion: "Helfer", gemeldet: GM, abgerechnet: AB, auto: "" }),
      reihe({ funktion: "Helfer", gemeldet: GM, abgerechnet: NUR, auto: "" }),
    ]);
    const d = computeWeek(dw).doppel;
    expect(d.length).toBe(1);
    expect(d[0].name).toBe(GM);
  });
});
