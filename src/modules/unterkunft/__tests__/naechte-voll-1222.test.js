// D1 (RECETTE-60, R07) · fix:naechte_voll_1222 — toutes les nuits comptées, ou pas de prix. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { NAECHTE_VOLL_SCHALTER, ZEITRAUM_ZU_LANG, KEIN_PREIS_GEKUERZT } from "../../../lib/naechteVoll1222.js";
import { tageZwischen, tageAnzahl, kandidatFehler } from "../entscheidung.js";
import { naechteDesDossiers, anreiseVorabendNoetig } from "../planFreigabe.js";
import { buchungsNaechte } from "../../../lib/zwilling/paar1215.js";
import { haeuserInDerNaehe } from "../ukBedarf.js";
import { machbarkeit } from "../../../lib/zwilling/machbarkeit.js";

const stellen = (wert) => schalterLeserSetzen(() => (wert ? { [NAECHTE_VOLL_SCHALTER]: wert } : {}));
afterEach(() => schalterLeserSetzen(null));

const lauf = (bis, uhrzeit = "22:00-06:00", von = "2027-01-04", anzahl = 1) => machbarkeit({
  auftrag: { baustelle: "BS-Nord", von, bis, uhrzeit, funktionen: [{ code: "SIPO", anzahl }],
    wirtschaft: { entfernungKm: 100, preisProNachtEuro: 50, kostenOhneMobilitaetEuro: 0 } },
  weeks: [], sd: { mitarbeiter: [] }, verf: {}, antraege: [], dokumente: null,
  unterkuenfte: { entscheidungen: [], regeln: { fahrtRegel: "km_satz", kmSatzEuro: 0.3 } },
  preise: { projekt: { preise: { SIPO: 10, 100: 10 } }, katalogKunde: null } }).wirtschaft;
const feld = (w, s, f) => w.spalten[s].zeilen.find((z) => z.feld === f).posten;

describe("AN : toutes les nuits", () => {
  it("nuit : 62, 63, 90 et 366 nuits ; le prix suit", () => {
    stellen("an");
    for (const [bis, n] of [["2027-03-06", 62], ["2027-03-07", 63], ["2027-04-03", 90], ["2028-01-04", 366]]) {
      const w = lauf(bis); expect(w.spalten.unterkunft.ergebnis, bis).toEqual(expect.any(Number)); expect([w.naechteJeKopf, feld(w, "unterkunft", "uebernachtung").wert], bis).toEqual([n, n * 50]);
    }
  });
  it("jour : 90 jours = 89 nuits ; deux personnes = le double", () => {
    stellen("an");
    expect(lauf("2027-04-03", "07:00-16:00").naechteJeKopf).toBe(89);
    expect(feld(lauf("2027-04-03", "22:00-06:00", "2027-01-04", 2), "unterkunft", "uebernachtung").wert).toBe(9000);
  });
  it("le changement d'heure et l'année bissextile ne font ni gagner ni perdre un jour", () => {
    stellen("an");
    expect(tageAnzahl("2027-03-27", "2027-03-29")).toBe(3); expect(tageAnzahl("2026-10-24", "2026-10-26")).toBe(3);
    expect(tageAnzahl("2028-01-01", "2028-12-31")).toBe(366); expect(tageAnzahl("2027-01-01", "2027-12-31")).toBe(tageZwischen("2027-01-01", "2027-12-31").length);
    for (const [a, b] of [["", ""], ["2027-02-02", "2027-02-01"], ["x", "2027-02-01"]]) expect(tageAnzahl(a, b)).toBe(0);
  });
  it("plus de 366 nuits : non lues en entier → aucun montant qui en dépend, et la raison", () => {
    stellen("an");
    const w = lauf("2028-02-07");
    expect(w.naechteJeKopf).toBeNull(); expect(w.naechteFormel).toBe(KEIN_PREIS_GEKUERZT);
    for (const [s, f] of [["unterkunft", "uebernachtung"], ["unterkunft", "erloes"], ["pendeln", "fahrten"], ["pendeln", "erloes"]]) {
      expect(feld(w, s, f), `${s} ${f}`).toMatchObject({ wert: null, zustand: "unbekannt", grund: KEIN_PREIS_GEKUERZT });
    }
    expect([w.spalten.pendeln.ergebnis, w.spalten.unterkunft.ergebnis, w.vergleich.ersparnisEuro]).toEqual([null, null, null]);
  });
  it("le dossier Unterkunft et la réservation comptent aussi tout le séjour", () => {
    stellen("an");
    const e = { von: "2027-01-04", bis: "2027-04-03", nachtSchicht: true };
    expect(naechteDesDossiers(e)).toBe(90); expect(naechteDesDossiers({ ...e, nachtSchicht: false })).toBe(89);
    expect(anreiseVorabendNoetig({ von: "2027-01-04", bis: "2027-01-04" })).toBe(true);
    expect(buchungsNaechte(e)).toEqual({ von: "2027-01-04", bis: "2027-04-03" });
  });
  it("un candidat au-delà de dix ans est refusé avec une phrase, jamais coupé", () => {
    stellen("an");
    const k = { mitarbeiterName: "MA-01", baustelle: "BS-Nord", von: "2027-01-04" };
    expect(kandidatFehler({ ...k, bis: "2027-04-03" })).toBeNull(); expect(kandidatFehler({ ...k, bis: "2206-04-03" })).toBe(ZEITRAUM_ZU_LANG);
  });
});

describe("AUS : hier, à l'identique", () => {
  it("absente, « aus » ou lecteur en panne : 62", () => {
    for (const pose of [() => stellen(null), () => stellen("aus"), () => schalterLeserSetzen(() => { throw new Error("x"); }), () => schalterLeserSetzen(null)]) {
      pose();
      expect(tageZwischen("2027-01-04", "2027-04-03")).toHaveLength(62); expect(tageAnzahl("2027-01-04", "2027-04-03")).toBe(62);
      expect(naechteDesDossiers({ von: "2027-01-04", bis: "2027-04-03", nachtSchicht: true })).toBe(62);
      expect(kandidatFehler({ mitarbeiterName: "MA-01", baustelle: "BS-Nord", von: "2027-01-04", bis: "2206-04-03" })).toBeNull();
    }
    stellen(null); expect(lauf("2028-02-07").naechteJeKopf).toBe(62); expect(feld(lauf("2028-02-07"), "pendeln", "erloes").wert).toBeGreaterThan(0);
  });
});

describe("lits libres d'une maison (ukBedarf)", () => {
  const haus = { id: "H1", name: "Haus A", plaetze: 1, status: "Aktiv", belegungen: [{ id: "b1", mitarbeiter: "MA-01", von: "2027-03-20", bis: "2027-03-31" }] };
  const frei = () => haeuserInDerNaehe({ baustelle: "BS-Nord", von: "2027-01-04", bis: "2027-04-03", unterkuenfte: [haus] })[0].freiMin;
  it("AN : une maison prise au 76e jour n'est plus dite libre ; AUS : comme hier", () => {
    stellen("an"); expect(frei()).toBe(0);
    stellen(null); expect(frei()).toBe(1);
  });
});
