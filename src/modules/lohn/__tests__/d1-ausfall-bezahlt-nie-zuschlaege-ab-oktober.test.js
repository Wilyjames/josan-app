import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  D1 — 26.10.2026 · DÉCISION DE LE PROPRIÉTAIRE : « jamais de Zuschläge » sur un
//  Ausfall bezahlt, et la case des Konditionen disparaît.
//
//  Le dernier mois payé est SEPTEMBRE 2026 : un mois payé ne bouge pas d'un
//  centime. La règle se pose donc à une DATE (Stichtag 01.10.2026), comme
//  `BESTAETIGUNG_PFLICHT_AB` ou `vmaRegelAm` : une Schicht est jugée par le
//  régime en vigueur À SA DATE.
//    · avant le 01.10 : exactement ce que la case disait (banc n°233) ;
//    · à partir du 01.10 : Grundlohn NU, quelle que soit la case — paie,
//      Stundenzettel, DATEV et bandeau du plan, ensemble.
//  Un jour illisible ne rouvre pas l'ancien régime : pas d'argent deviné.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  zuschlagPflicht, setAusfallBezahltZuschlaege, lohnVoll, statusWirkung,
  AUSFALL_OHNE_ZUSCHLAEGE_AB,
} from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, lohnEinsatz, datevZeilen } from "../logic.js";

const NAME = "P-D1-AUSFALL";
const SD = {
  mitarbeiter: [{ id: "u1", name: NAME, vertrag: "teilzeit_80" }],
  loehne: { u1: { std: 18 } },
};
// Deux dimanches, la même nuit 18:00-02:00 : l'un payé (août), l'autre ouvert (octobre).
const schicht = (iso, monday, status) => ({
  id: "e-" + iso, name: NAME, date: new Date(iso + "T00:00:00"),
  monday, tag: 6, funktion: "100 SI",
  von: "18:00", bis: "02:00", net: 450, uhrzeit: "18:00-02:00",
  baustelle: "P-D1", status, wirk: statusWirkung(status),
});
const AUG = schicht("2026-08-23", new Date(2026, 7, 17), "Ausfallschicht bezahlt");
const OKT = schicht("2026-10-18", new Date(2026, 9, 12), "Ausfallschicht bezahlt");
const OKT_NORMAL = schicht("2026-10-18", new Date(2026, 9, 12), "");
const GRUNDLOHN = 135;
const MIT_ZUSCHLAG = 202.51;
const AN = { ausfallBezahltZuschlaege: true };

beforeEach(() => setAusfallBezahltZuschlaege(true));
afterEach(() => setAusfallBezahltZuschlaege(false));

describe("D1 UNIT — la frontière est une date, pas une case", () => {
  it("le Stichtag est le 01.10.2026 — le lendemain du dernier mois payé", () => {
    expect(AUSFALL_OHNE_ZUSCHLAEGE_AB).toBe("2026-10-01");
  });

  it("zuschlagPflicht juge l'Ausfall bezahlt au jour de la Schicht", () => {
    const w = statusWirkung("Ausfallschicht bezahlt");
    expect(zuschlagPflicht(w, new Date(2026, 8, 30))).toBe(true);    // 30.09 : mois payé, la case vaut
    expect(zuschlagPflicht(w, "2026-09-30")).toBe(true);
    expect(zuschlagPflicht(w, new Date(2026, 9, 1))).toBe(false);    // 01.10 : jamais
    expect(zuschlagPflicht(w, "2026-10-01")).toBe(false);
    expect(zuschlagPflicht(w, new Date(2027, 0, 3))).toBe(false);
    expect(zuschlagPflicht(w)).toBe(false);                          // pas de jour : pas d'argent deviné
    expect(zuschlagPflicht(w, "n'importe quoi")).toBe(false);
  });

  it("une Schicht normale garde ses Zuschläge des deux côtés du Stichtag", () => {
    const w = statusWirkung("");
    expect(zuschlagPflicht(w, "2026-09-30")).toBe(true);
    expect(zuschlagPflicht(w, "2026-10-01")).toBe(true);
    expect(zuschlagPflicht(w)).toBe(true);
  });
});

describe("D1 KETTE — octobre paie le Grundlohn NU, août ne bouge pas", () => {
  it("lohnVoll (bandeau du plan, Statistik) : case cochée, octobre sans Zuschläge", () => {
    expect(lohnVoll(SD, OKT, OKT.date).zu.sum).toBe(0);
    expect(lohnVoll(SD, OKT, OKT.date).total).toBe(GRUNDLOHN);
    expect(lohnVoll(SD, AUG, AUG.date).zu.sum).toBeGreaterThan(0);
  });

  it("lohnEinsatz : la Konfig cochée n'ouvre plus rien à partir du 01.10", () => {
    expect(lohnEinsatz(SD, AN, OKT).zuschlaege.sum).toBe(0);
    expect(lohnEinsatz(SD, AN, OKT).brutto).toBe(GRUNDLOHN);
    setAusfallBezahltZuschlaege(false);   // même sans le drapeau du module
    expect(lohnEinsatz(SD, AN, OKT).brutto).toBe(GRUNDLOHN);
    expect(lohnEinsatz(SD, AN, AUG).zuschlaege.sum).toBeGreaterThan(0);
  });

  it("paie, Stundenzettel et DATEV d'octobre disent le MÊME Grundlohn NU", () => {
    const res = berechneLohnMonat({ einsaetze: [OKT], sd: SD, konfig: AN, monat: "2026-10" });
    const row = res.rows.find((r) => r.name === NAME);
    const nw = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, einsaetze: [OKT], kategorien: [] });
    expect(row.brutto).toBe(GRUNDLOHN);
    expect(row.zuschlagSum).toBe(0);
    expect(nw.lohnkosten.zuschlaege.nz.summe).toBe(0);
    expect(nw.lohnkosten.zuschlaege.sz.summe).toBe(0);
    expect(nw.lohnkosten.gesamt).toBe(GRUNDLOHN);
    const jour = nw.zeilen.find((z) => z.datum === "2026-10-18");
    expect(jour.ausfall).toBe(true);
    expect(jour.nz).toBe(0);
    expect(jour.sz).toBe(0);
    const somme = datevZeilen(res, "2026-10").filter((z) => z.name === NAME)
      .reduce((s, z) => s + (+String(z.betrag).replace(",", ".") || 0), 0);
    expect(Math.round(somme * 100) / 100).toBe(GRUNDLOHN);
  });

  it("le mois payé (août, case cochée) garde EXACTEMENT son euro", () => {
    const res = berechneLohnMonat({ einsaetze: [AUG], sd: SD, konfig: AN, monat: "2026-08" });
    const nw = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD, einsaetze: [AUG], kategorien: [] });
    expect(res.rows[0].brutto).toBe(MIT_ZUSCHLAG);
    expect(nw.lohnkosten.gesamt).toBe(MIT_ZUSCHLAG);
  });

  it("une Schicht normale d'octobre garde ses Zuschläge", () => {
    const res = berechneLohnMonat({ einsaetze: [OKT_NORMAL], sd: SD, konfig: AN, monat: "2026-10" });
    expect(res.rows[0].brutto).toBe(MIT_ZUSCHLAG);
  });
});
