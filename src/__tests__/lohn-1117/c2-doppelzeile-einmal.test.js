// C2 (17.11.2026) · une personne, une Schicht, deux lignes du même Kasten (deux fonctions) : payée UNE fois — la première
// ligne fait foi, comme à la Zeiterfassung (clause 311) — et le Prüfassistent garde l'alerte « doppelte_stunden ».
// Clé lohn:doppelzeile_einmal_1117 — AUS = la paie d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { lohnZaehltMarkiert } from "../../modules/lohn/lohnMonatQuelle.js";
import { lohnZeilenAus, lohnAnomalien } from "../../modules/lohn/pruefassistent.js";
import { DOPPELZEILE_SCHALTER, doppelzeilenVon } from "../../modules/lohn/doppelzeile.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const TAG = "16.11-22.11.26", NAME = "Testperson Alpha", ANDERE = "Testperson Beta";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-C2";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-0001" };
  const zeile = (f, n) => ({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 0 ? f : "", gemeldet: d === 0 ? n : "", abgerechnet: "", auto: "" })) });
  b.pers = [zeile("100 SI", NAME), zeile("200 ARB", NAME), zeile("100 SI", ANDERE)];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b] };
}
const sd = { mitarbeiter: [{ id: "m1", name: NAME }, { id: "m2", name: ANDERE }], loehne: { m1: { std: 20 }, m2: { std: 20 } } };
const w = woche();
const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag), monday: w.monday }));
const K = { nurBestaetigt: false };
const IST = { [`${TAG}_0_0_0`]: { von: "07:00", bis: "12:00", st: "ok" } };   // le relevé de l'unique ligne visible : 5 h
const paie = (ist = {}, liste = einsaetze) => berechneLohnMonat({ einsaetze: liste, sd, konfig: K, ist, monat: "2026-11", befund: befundKarte({ ist }) });
const zeileVon = (res, name) => res.rows.find((r) => r.name === name);
const codes = (res) => lohnAnomalien(lohnZeilenAus({ res }), null, "2026-11-30").map((a) => a.typ);

afterEach(() => lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, null));

describe("C2 · deux lignes du même Kasten pour la même personne", () => {
  it("AN, avec le relevé 07:00–12:00 : UNE présence payée (300 min), pas la ligne fantôme en plus", () => {
    lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true);
    const A = zeileVon(paie(IST), NAME);
    expect({ zeilen: A.count, netMin: A.netMin, grund: A.grund }).toEqual({ zeilen: 1, netMin: 300, grund: 100 });
  });
  it("AN, sans relevé : la Schicht planifiée payée une fois", () => {
    const aus = zeileVon(paie(), NAME);
    lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true);
    const an = zeileVon(paie(), NAME);
    expect(an.count).toBe(1);
    expect(an.netMin * 2).toBe(aus.netMin);
    expect(an.grund * 2).toBeCloseTo(aus.grund, 2);
    expect(an.brutto).toBeLessThan(aus.brutto);
  });
  it("AN : l'alerte « doppelte_stunden » tient, avec et sans relevé", () => {
    lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true);
    expect(codes(paie())).toContain("doppelte_stunden");
    expect(codes(paie(IST))).toContain("doppelte_stunden");
  });
  it("AN : l'autre personne du Kasten ne bouge pas", () => {
    const aus = zeileVon(paie(IST), ANDERE);
    lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true);
    const an = zeileVon(paie(IST), ANDERE);
    expect(an).toEqual(aus);
    expect(an.doppelzeilen).toBeUndefined();
  });
  it("AN : la marque à la source — Nachweis et AZK ne comptent pas la seconde ligne (lohnZaehltNicht)", () => {
    lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true);
    const markiert = lohnZaehltMarkiert(einsaetze, K, null);
    expect(markiert.filter((e) => e.lohnDoppelzeile).map((e) => e.id)).toEqual([`${TAG}_0_0_1`]);
    expect(markiert.find((e) => e.lohnDoppelzeile).lohnZaehltNicht).toBe(true);
    const A = zeileVon(paie(IST, markiert), NAME);
    expect({ zeilen: A.count, netMin: A.netMin }).toEqual({ zeilen: 1, netMin: 300 });
    expect(codes(paie(IST, markiert))).toContain("doppelte_stunden");
  });
  it("AN : deux Kasten différents le même jour restent deux Schichten", () => {
    lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true);
    const zwei = [{ ...einsaetze[0] }, { ...einsaetze[0], id: `${TAG}_1_0_0` }];
    expect(doppelzeilenVon(zwei).size).toBe(0);
  });
  it("AUS (défaut) : comme avant — les deux lignes payées, aucune marque, aucun champ en plus", () => {
    const A = zeileVon(paie(IST), NAME);
    expect(A.count).toBe(2);
    expect(A.doppelzeilen).toBeUndefined();
    expect(doppelzeilenVon(einsaetze).size).toBe(0);
    expect(lohnZaehltMarkiert(einsaetze, K, null).some((e) => e.lohnDoppelzeile)).toBe(false);
  });
});
