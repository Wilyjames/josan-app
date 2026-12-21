// 18.11.2026 · Une règle « Überstundenzuschlag » posée comme règle de JOUR sur les sept jours paie la majoration sur
// TOUTES les heures, dès la première (constat en prod : un jour ordinaire de 8 h portait 8 h d'ÜZ). Le propriétaire l'a
// décochée à l'écran, puis : « il faut enlever ce réglage de l'app ». Clé lohn:uez_wochentag_sperre_1118 : une telle
// règle n'est jamais en vigueur, même cochée ; l'ÜZ ne vient que de la règle « Überstunden » (après la référence du jour).
// AUS = comme aujourd'hui, au centime. MONDE INVENTÉ (taux 20 €/h, personne inventée).
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { berechneLohnMonat, } from "../../modules/lohn/logic.js";
import { UEZ_WOCHENTAG_SPERRE_SCHALTER, uezWochentagRegel, zuschlagRegelnAm } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { sdMit, schicht } from "../../modules/lohn/__tests__/audit/_audit-welt.js";

afterEach(() => lohnEntscheidSetzen(UEZ_WOCHENTAG_SPERRE_SCHALTER, null));
const an = () => lohnEntscheidSetzen(UEZ_WOCHENTAG_SPERRE_SCHALTER, true);
const AB = "2026-09-01";
const SO = { id: "t-so", name: "Sonntagszuschlag", typ: "tag", tage: [6], proz: 50, aktiv: true, gueltigAb: AB, lohnart: 8101 };
const FALSCH = { id: "t-falsch", name: "Überstundenzuschlag", typ: "tag", tage: [0, 1, 2, 3, 4, 5, 6], proz: 25, aktiv: true, gueltigAb: AB, lohnart: 8103 };
const RICHTIG = { id: "t-uez", name: "Überstundenzuschlag", typ: "ueberstunden", referenzStunden: 8, tage: [], proz: 25, aktiv: true, gueltigAb: AB, lohnart: 8106 };
const welt = (regeln) => sdMit({ zuschlaege: { regeln, feiertage: [] }, lnAbgleichRegeln: "aus" });
const uez = (regeln, von, bis, tag = 4) => {
  const r = berechneLohnMonat({ einsaetze: [schicht(new Date(2026, 10, tag), von, bis)], sd: welt(regeln), konfig: { nurBestaetigt: false }, monat: "2026-11" });
  const z = r.rows[0].zuschlaege || {};
  return z["Überstundenzuschlag"] ? z["Überstundenzuschlag"].h : 0;
};

describe("ÜZ · une règle de jour sur les sept jours ne paie plus", () => {
  it("reconnaît la règle fausse, et elle seule", () => {
    expect([FALSCH, RICHTIG, SO].map(uezWochentagRegel)).toEqual([true, false, false]);
    expect(uezWochentagRegel({ ...FALSCH, tage: [0, 1, 2, 3, 4, 5] })).toBe(false);
    expect(uezWochentagRegel({ ...FALSCH, name: "Schmutzzulage" })).toBe(false);
  });
  it("le motif est PRÉCIS (M5, 18.11) : Überstund…, Ueberstund…, Überstd., ÜZ, UEZ — jamais Übernachtung ni Übung", () => {
    const tag = (name) => uezWochentagRegel({ ...FALSCH, name });
    expect(["Überstundenzuschlag", "ueberstunden", "Überstd. 25 %", "ÜZ", "UEZ-Zuschlag"].map(tag)).toEqual([true, true, true, true, true]);
    expect(["Übernachtung", "Übernachtungszuschlag", "Übung", "Ü-Zuschlag", "UEZA", "Üz2"].map(tag)).toEqual([false, false, false, false, false, false]);
  });
  it("AN : une règle « Übernachtungszuschlag » de jour sur Mo–So reste PAYÉE, comme en AUS", () => {
    const NACHT = { id: "t-ub", name: "Übernachtungszuschlag", typ: "tag", tage: [0, 1, 2, 3, 4, 5, 6], proz: 10, aktiv: true, gueltigAb: AB, lohnart: 8120 };
    const h = () => {
      const r = berechneLohnMonat({ einsaetze: [schicht(new Date(2026, 10, 4), "07:00", "15:30")], sd: welt([SO, NACHT, RICHTIG]), konfig: { nurBestaetigt: false }, monat: "2026-11" });
      return ((r.rows[0].zuschlaege || {})["Übernachtungszuschlag"] || {}).h || 0;
    };
    const aus = h();
    an();
    expect(aus).toBe(8);
    expect(h()).toBe(aus);
  });
  it("AUS (défaut) : comme aujourd'hui — la règle fausse paie 8 h d'ÜZ sur un jour ordinaire de 8 h", () => {
    expect(uez([SO, FALSCH, RICHTIG], "07:00", "15:30")).toBe(8);
    expect(uez([SO, FALSCH], "07:00", "15:30")).toBe(8);
  });
  it("AN : avec la bonne règle — 8 h nettes donnent 0, 9 h 30 nettes donnent 1 h 30", () => {
    an();
    expect(uez([SO, FALSCH, RICHTIG], "07:00", "15:30")).toBe(0);
    expect(uez([SO, FALSCH, RICHTIG], "07:00", "17:30")).toBe(1.5);
  });
  it("AN : la règle fausse seule ne paie rien", () => {
    an();
    expect(uez([SO, FALSCH], "07:00", "17:30")).toBe(0);
    expect(zuschlagRegelnAm(welt([SO, FALSCH]), new Date(2026, 10, 4)).map((r) => r.id)).toEqual(["t-so"]);
  });
  it("AN : la règle fausse DÉCOCHÉE (l'état de la prod après le geste du 18.11) — même résultat qu'en AUS", () => {
    const regeln = [SO, { ...FALSCH, aktiv: false }, RICHTIG];
    const aus = [uez(regeln, "07:00", "15:30"), uez(regeln, "07:00", "17:30")];
    an();
    expect([uez(regeln, "07:00", "15:30"), uez(regeln, "07:00", "17:30")]).toEqual(aus);
    expect(aus).toEqual([0, 1.5]);
  });
  it("AN : le Sonntagszuschlag n'est pas touché", () => {
    an();
    const r = berechneLohnMonat({ einsaetze: [schicht(new Date(2026, 10, 8), "07:00", "15:30")], sd: welt([SO, FALSCH, RICHTIG]), konfig: { nurBestaetigt: false }, monat: "2026-11" });
    expect((r.rows[0].zuschlaege || {})["Sonntagszuschlag"].h).toBe(8);
  });
  it("lib/lohn.js garde 1 509 lignes", () => {
    expect(readFileSync("src/lib/lohn.js", "utf8").trimEnd().split("\n").length).toBe(1509);
  });
});
