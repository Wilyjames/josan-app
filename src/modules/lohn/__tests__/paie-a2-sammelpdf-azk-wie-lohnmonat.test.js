// ============================================================
//  paie A2 (10.11.2026) — LE STUNDENZETTEL DU SAMMEL-PDF DIT LE MÊME GESAMT
//  QUE LE LOHN-MONAT, AUSSI LE MOIS OÙ LE COMPTE (AZK) PAIE.
//
//  MONDE INVENTÉ : « P-A2-TZ », Teilzeit 80 h, 14,00 €/h, Schichten de jour
//  07:00–15:30 (8 h nettes, 30 min de pause).
//   · octobre 2026 : 11 Schichten = 88 h → 8 h d'Aufbau RETENUES (LN-ABGLEICH,
//     règle datée 01.09.2026) : 1 232,00 − 112,00 = 1 120,00 € ;
//   · novembre 2026 : 5 Schichten = 40 h → 560,00 € + les 8 h du compte
//     (112,00 €) = 672,00 €.
//  HIER : le Sammel-PDF (monatsende.js#nachweisBaustelleFuer) imprimait pour
//  novembre « Gesamt 560,00 € » et « Abbau unbezahlt 8 h — Saldo aus Monaten vor
//  dem Stichtag » : il ne recevait ni l'Aufbau du mois d'avant ni le solde
//  payable, que l'Einzel-Nachweis (NachweisTab) et le Lohn-Monat reçoivent.
//  Trois documents du même mois, deux montants (écart 112,00 €).
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { nachweisBaustelleFuer, sammelNachweise } from "../monatsende.js";
import { FREIGEGEBEN, freigabeSchluessel } from "../repository.js";
import { statusWirkung, ZUSCHLAG_DEF, netMinutes, normSd, geldLinie } from "../../../lib/lohn.js";

const TZ = { id: "p-a2-tz", name: "P-A2-TZ", vertrag: "teilzeit_80" };
const SD = normSd({ mitarbeiter: [TZ], loehne: { [TZ.id]: { std: 14 } }, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF }, vertragStunden: {} });
const lundi = (iso) => { const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); const p = (n) => String(n).padStart(2, "0"); return { monday: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tag: wd }; };
let lauf = 0;
const schicht = (iso) => ({ id: "a2-" + (++lauf), name: TZ.name, funktion: "100 SI", ...lundi(iso), date: iso, von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30",
  net: netMinutes("07:00", "15:30", iso), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BV-A2" });
const E = [
  ...["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "16"].map((t) => schicht(`2026-10-${t}`)),
  ...["02", "03", "04", "05", "06"].map((t) => schicht(`2026-11-${t}`)),
];
const QUELLEN = { antraege: [], verwaltung: {}, buero: [], merk: {}, azkEinstellungen: [], azkKorrekturen: [] };

const lohnMonat = (monat) => {
  const kat = kategorienJeMaBauer({ antraege: [], verwaltung: {}, sd: SD, einsaetze: E });
  const azk = azkAuszahlungBauer({ sd: SD, einsaetze: E, kategorienJeMaFuer: kat, ist: {}, azkEinstellungen: [], azkKorrekturen: [], merk: {} });
  return berechneLohnMonat(lohnMonatArgumente({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, ist: {}, monat, kategorienJeMaFuer: kat, azkAuszahlungFuer: azk }));
};
const sammel = (monat) => nachweisBaustelleFuer({ ma: TZ, monat, sd: SD, einsaetze: E, ist: {}, quellen: QUELLEN });

describe("paie A2 — socle : le monde se vérifie de tête", () => {
  it("chaque Schicht fait 8 h nettes ; 88 h en octobre, 40 h en novembre", () => {
    expect(E.every((e) => e.net === 480)).toBe(true);
    expect(lohnMonat("2026-10").rows[0].netMin / 60).toBe(88);
    expect(lohnMonat("2026-11").rows[0].netMin / 60).toBe(40);
  });
});

describe("paie A2 — octobre : 8 h d'Aufbau retenues, partout 1 120,00 €", () => {
  const L = lohnMonat("2026-10").rows[0];
  const N = sammel("2026-10");
  it("Lohn-Monat : 1 232,00 − 112,00 = 1 120,00 €", () => {
    expect([L.grund, L.azkAuszahlung, L.brutto]).toEqual([1232, -112, 1120]);
  });
  it("Sammel-PDF : le même Gesamt, le même compte (8 h de plus, 8 h au solde)", () => {
    expect(N.lohnkosten.gesamt).toBe(1120);
    expect([N.azk.aufbau, N.azk.neu]).toEqual([8, 8]);
    expect(N.azk.auszahlung.betrag).toBe(-112);
  });
});

describe("paie A2 — novembre : les 8 h du compte sont versées, partout 672,00 €", () => {
  const res = lohnMonat("2026-11");
  const L = res.rows[0];
  const N = sammel("2026-11");
  it("Lohn-Monat : 560,00 + 112,00 = 672,00 €", () => {
    expect([L.grund, L.azkAuszahlung, L.brutto]).toEqual([560, 112, 672]);
  });
  it("Sammel-PDF : 672,00 € (hier 560,00 €) — le compte revient à 0, rien « unbezahlt »", () => {
    expect(N.lohnkosten.gesamt).toBe(672);
    expect(N.azk.auszahlung.betrag).toBe(112);
    expect(N.azk.auszahlung.abbauUnbezahlt).toBe(0);
    expect(N.azk.neu).toBe(0);
  });
  it("et le DATEV du mois porte le même euro que le Stundenzettel", () => {
    const summe = geldLinie(datevZeilen(res, SD).reduce((s, z) => s + z.betrag, 0));
    expect(summe).toBe(N.lohnkosten.gesamt);
  });
  it("la liste du Sammel-PDF (mois libéré) rend ce même Stundenzettel", () => {
    const liste = sammelNachweise({ sd: SD, monat: "2026-11", einsaetze: E, ist: {}, quellen: QUELLEN, freigaben: { [freigabeSchluessel("2026-11", TZ.id)]: { status: FREIGEGEBEN } } });
    expect(liste).toHaveLength(1);
    expect(liste[0].n.lohnkosten.gesamt).toBe(672);
    expect(sammelNachweise({ sd: SD, monat: "2026-11", einsaetze: E, ist: {}, quellen: QUELLEN, freigaben: {} }), "sans Freigabe : aucune feuille").toEqual([]);
  });
});

describe("paie A2 — sur deux mois, rien ne se perd ni ne se paie deux fois", () => {
  it("Σ Gesamt des deux Stundenzettel = Σ Brutto des deux Lohn-Monate = 128 h × 14,00 €", () => {
    const nw = sammel("2026-10").lohnkosten.gesamt + sammel("2026-11").lohnkosten.gesamt;
    const lm = lohnMonat("2026-10").rows[0].brutto + lohnMonat("2026-11").rows[0].brutto;
    expect([nw, lm]).toEqual([1792, 1792]);
    expect(128 * 14).toBe(1792);
  });
});
