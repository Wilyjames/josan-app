// ============================================================
//  SMART v2 · LOT B — LA LAGE DU MITARBEITER (concept V2 §2.3, §5 ligne 1).
//
//  CE BANC TIENT :
//   ① TROIS ÉTATS : plan non lu → « nicht_gelesen » ; lu et vide → « leer » ;
//     lu avec une Schicht, un point ou une pièce → « offen » ;
//   ② les TROIS HORIZONS bornent juste : la Schicht du jeudi n'est pas dans
//     « heute » (mardi), elle est dans « woche » et « monat » ;
//   ③ le KOMPASS vient de `mappeKopf` : TÉMOIN POSITIF, un « Nicht erhalten »
//     signalé sur SA Schicht monte ; celui d'une autre personne ne monte pas ;
//     une file non lue n'est pas un Kompass vide ;
//   ④ la VORSCHAU ne compte que SES pièces, et seulement celles qui ne seront
//     plus valables à la fin de l'horizon ; une date illisible compte ;
//   ⑤ l'ASSISTENT compte les Aufträge ouverts ; une liste non lue le dit ;
//   ⑥ les quatre dimensions sans source disent « nicht gemessen » avec leur
//     raison, jamais zéro, et les sept identifiants sont ceux de DIMENSION.
//  Données inventées (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { lageMitarbeiter, LAGE_STAND, LAGE_DIMENSIONEN, OHNE_QUELLE, NICHT_GELESEN_TEXT } from "../lageMitarbeiter.js";
import { weltFuerKoordination } from "../../../modules/koordination/sichten.js";
import { nichtErhaltenSchluessel, materialNichtErhaltenQuelle } from "../../../modules/material/nichterhalten.js";

const ORT = "Musterstadt Hbf";
const SAKRA = "Erika Muster";
const LUNDI = new Date("2026-10-05T00:00:00");
const DIENSTAG_MORGEN = new Date("2026-10-06T08:00:00");
const LEER = {};
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
// Une Schicht le JEUDI 08.10 (tag 3), pour Erika Muster, en 150 SA.
const woche = (wer = SAKRA) => ({
  tag: "2026-W41", monday: LUNDI,
  blocks: [{
    titles: tage((d) => (d === 3 ? ORT : "")),
    days: tage((d) => (d === 3 ? { uhrzeit: "22:00-06:00", kunde: "InfraGo", anr: "A-1" } : LEER)),
    pers: [{ perDay: tage((d) => (d === 3 ? { gemeldet: wer, funktion: "150 SA" } : LEER)) }],
  }],
});
const DATA = { weeks: [woche()], stammdaten: { mitarbeiter: [] } };
const ERIKA = { name: SAKRA, maId: "" };

/** Un « Nicht erhalten » signalé sur la Schicht du jeudi, par `person`. */
const welt = (person = SAKRA) => {
  const m = { weekTag: "2026-W41", block: "0", tag: "3", datum: "2026-10-08",
    beginn: "2026-10-08T22:00:00.000Z", baustelle: ORT, artikel: "GSM-R-Gerät",
    artikelId: "inv-gsmr", person, eigentum: "josan", firma: null,
    gemeldetAm: "2026-10-06T07:00:00.000Z", gemeldetVon: person,
    id: "m-1", schluessel: null, zurueckgezogen: false };
  return weltFuerKoordination({ jetzt: "2026-10-06T08:00:00.000Z",
    nichtErhaltenGemeldet: materialNichtErhaltenQuelle([{ ...m, schluessel: nichtErhaltenSchluessel(m) }], []) });
};
const H = (lage, id) => lage.horizonte.find((h) => h.id === id);
const D = (lage, id) => lage.dimensionen.find((d) => d.id === id);

describe("Lage MA · ① les trois états", () => {
  it("plan non lu : « nicht_gelesen », et aucun horizon ne prétend être vide", () => {
    const l = lageMitarbeiter({ data: null, person: ERIKA, jetzt: DIENSTAG_MORGEN });
    expect(l.stand).toBe(LAGE_STAND.NICHT_GELESEN);
    for (const h of l.horizonte) expect(h.stand).toBe(LAGE_STAND.NICHT_GELESEN);
  });
  it("plan lu, rien pour elle : « leer », un fait mesuré", () => {
    const l = lageMitarbeiter({ data: { weeks: [woche("Otto Muster")] }, person: ERIKA,
      jetzt: DIENSTAG_MORGEN, welt: welt(), auftraege: [], dossiers: [] });
    expect(l.stand).toBe(LAGE_STAND.LEER);
  });
  it("plan lu avec sa Schicht : « offen »", () => {
    const l = lageMitarbeiter({ data: DATA, person: ERIKA, jetzt: DIENSTAG_MORGEN, welt: welt(), dossiers: [] });
    expect(l.stand).toBe(LAGE_STAND.OFFEN);
  });
});

describe("Lage MA · ② ③ les horizons et le Kompass", () => {
  const l = lageMitarbeiter({ data: DATA, person: ERIKA, jetzt: DIENSTAG_MORGEN, welt: welt(), dossiers: [] });
  it("la Schicht du jeudi n'est pas dans « heute » (mardi), elle est dans « woche » et « monat »", () => {
    expect(H(l, "heute").schichten).toBe(0);
    expect(H(l, "heute").stand).toBe(LAGE_STAND.LEER);
    expect(H(l, "woche").schichten).toBe(1);
    expect(H(l, "monat").schichten).toBe(1);
    expect(H(l, "woche").bis).toBe("2026-10-12");
  });
  it("TÉMOIN POSITIF : le manque signalé sur SA Schicht monte au Kompass, une fois", () => {
    const punkte = H(l, "woche").kompass.punkte;
    expect(punkte.map((p) => p.regel)).toEqual(["material_nicht_bereit"]);
    expect(D(l, "kompass")).toMatchObject({ gemessen: true, anzahl: 1 });
  });
  it("le manque d'une AUTRE personne ne monte pas", () => {
    const autre = lageMitarbeiter({ data: DATA, person: ERIKA, jetzt: DIENSTAG_MORGEN,
      welt: welt("Otto Muster"), dossiers: [] });
    expect(H(autre, "woche").kompass.punkte).toEqual([]);
    expect(D(autre, "kompass")).toMatchObject({ gemessen: true, anzahl: 0 });
  });
  it("une file non lue n'est pas un Kompass vide", () => {
    const k = lageMitarbeiter({ data: DATA, person: ERIKA, jetzt: DIENSTAG_MORGEN, welt: null, dossiers: [] });
    expect(H(k, "woche").kompass.gelesen).toBe(false);
    expect(D(k, "kompass")).toEqual({ id: "kompass", gemessen: false, grund: NICHT_GELESEN_TEXT });
  });
});

describe("Lage MA · ④ ⑤ Vorschau et Assistent", () => {
  const dossier = (name, stueck) => ({ person: { name, maId: null }, stueck });
  const vorschau = { dossiers: [
    dossier(SAKRA, { gueltigBis: "2026-10-20", stand: "ja" }),
    dossier(SAKRA, { gueltigBis: null, stand: "unbekannt" }),
    dossier("Otto Muster", { gueltigBis: "2026-10-07", stand: "ja" }),
  ] };
  const l = lageMitarbeiter({ data: DATA, person: ERIKA, jetzt: DIENSTAG_MORGEN, welt: welt(), vorschau,
    auftraege: [{ id: "a1", stand: "offen", zeit: "2026-10-06T07:00:00.000Z" }, { id: "a2", stand: "erledigt" }] });
  it("ses pièces seulement, et celles qui tombent avant la fin de l'horizon ; l'illisible compte", () => {
    expect(H(l, "woche").nachweise.liste).toHaveLength(1);
    expect(H(l, "monat").nachweise.liste).toHaveLength(2);
    expect(D(l, "vorschau")).toMatchObject({ gemessen: true, anzahl: 2 });
  });
  it("une Vorschau non lue le dit", () => {
    const n = lageMitarbeiter({ data: DATA, person: ERIKA, jetzt: DIENSTAG_MORGEN, welt: welt(), vorschau: null });
    expect(D(n, "vorschau")).toEqual({ id: "vorschau", gemessen: false, grund: NICHT_GELESEN_TEXT });
  });
  it("l'Assistent compte les Aufträge ouverts, et une liste non lue le dit", () => {
    expect(D(l, "assistent")).toMatchObject({ gemessen: true, anzahl: 1 });
    const n = lageMitarbeiter({ data: DATA, person: ERIKA, jetzt: DIENSTAG_MORGEN, auftraege: null });
    expect(D(n, "assistent").gemessen).toBe(false);
  });
});

describe("Lage MA · ⑥ les sept dimensions", () => {
  const l = lageMitarbeiter({ data: DATA, person: ERIKA, jetzt: DIENSTAG_MORGEN, welt: welt(), dossiers: [] });
  it("les sept identifiants, dans l'ordre du concept", () => {
    expect(l.dimensionen.map((d) => d.id)).toEqual(LAGE_DIMENSIONEN);
    expect(LAGE_DIMENSIONEN).toEqual(["zwilling", "vorschau", "assistent", "erfahrung", "kompass", "kette", "radar"]);
  });
  it("les quatre sans source disent « nicht gemessen » et pourquoi, jamais zéro", () => {
    for (const id of ["zwilling", "erfahrung", "kette", "radar"]) {
      expect(D(l, id)).toEqual({ id, gemessen: false, grund: OHNE_QUELLE });
    }
  });
});
