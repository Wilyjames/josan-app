// AUDIT (export-cloture-retenues) — le plancher 8 h (Lohnart 1006) dans la
// Statistik. La paie (`berechneLohnMonat` -> `mindestJeTag(rows, {name,
// sonderfaelle, sd})`) lit le Stichtag `sd.mindestAusAb` des Stammdaten ;
// la Statistik (`statistik/firmenkosten.js:72` -> `mindestAusGeld(G, …)` ->
// `mindestJeTag(A.rows, { name, sonderfaelle })`) ne passe PAS `sd`, donc
// retombe sur le Standard (01.09.2026 = plancher éteint). Dès que la maison
// règle `mindestAusAb` (champ prévu, LN_KONFORMITAET_FELDER), les deux
// chiffres divergent : la paie verse l'Aufstockung, la Statistik l'ignore.
// ROUGE tant que le défaut existe.
import { describe, it, expect } from "vitest";
import { statusWirkung } from "../../../../lib/lohn.js";
import { berechneLohnMonat, mindestAusGeld } from "../../logic.js";
import { firmenSeaue } from "../../../statistik/firmenkosten.js";
import { buildGeld } from "../../../../lib/geld.js";

const NAME = "P-AUDIT-MIN";
const SD = { mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 20 } },
  zuschlaege: { feiertage: [], regeln: [] }, mindestAusAb: "aus" };   // la maison garde le plancher 8 h
const d = new Date(2026, 9, 27);   // mardi 27.10.2026 (après MINDEST_PFLICHT_AB 22.10)
const E = [{ id: "k1", name: NAME, date: d, monday: d, tag: 0, funktion: "100 SI", von: "07:00", bis: "11:00",
  net: 240, uhrzeit: "07:00-11:00", baustelle: "B-MIN", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), durchgefuehrt: true }];

describe("AUDIT · Aufstockung 8 h : Statistik = Paie", () => {
  it("même mois, même homme, même Stammdaten", () => {
    const res = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-10" });
    const paieMindest = res.rows[0].mindest || 0;
    expect(paieMindest).toBeGreaterThan(0);   // la paie verse le plancher (4 h × 20 € = 80 €)
    // ce que la Statistik reçoit de buildGeld : netBy / rateBy par Einsatz
    const G = { all: E, netBy: { k1: 240 }, rateBy: { k1: 20 } };
    const stat = mindestAusGeld(G, { sd: SD }).summe;   // m7 : firmenSeaue passe désormais ses Stammdaten (la Statistik les a)
    expect(stat).toBe(paieMindest);   // ROUGE : 0 — la Statistik ne lit pas sd.mindestAusAb
  });
});

// m7 (06.11.2026) : la porte de la Statistik elle-même — `buildGeld` rend `sd`, `mindestAusGeld` le lit (repli G.sd).
describe("m7 · firmenSeaue lit sd.mindestAusAb", () => {
  it("le seau « mindest » de la Statistik = l'Aufstockung de la paie", () => {
    const G = { all: E, netBy: { k1: 240 }, rateBy: { k1: 20 }, sd: SD };   // m7 : buildGeld rend désormais ses Stammdaten (`geld.sd`)
    const s = firmenSeaue({ geld: G, sd: SD, einsaetze: E, periode: "monat", anker: "2026-10-20" });
    expect(s.mindest).toBe(80);
  });
});
describe("m7 · buildGeld rend ses Stammdaten", () => {
  it("geld.sd est data.stammdaten", () => {
    const data = { stammdaten: SD, weeks: [] };
    expect(buildGeld(data, {}, {}).sd).toBe(SD);
  });
});
