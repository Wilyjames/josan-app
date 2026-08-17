// ============================================================
//  TEST 48 · DÉFAUT n°229 — LE RÉGIME « ÜZ AUSBEZAHLT » PRIVAIT LE COMPTE
//  SANS JAMAIS PAYER LA MAJORATION.
//
//  Mesuré en production le 17.08.2026 (T14-MA-B, 2026-08, Std 18,
//  Teilzeit 80 h → volume 10, régime « ÜZ ausbezahlt (+%) », build
//  index-Ct3T4wQJ.js) : le Nachweis affiche « ÜZ – 25 % · 5 h · 22,50 € »
//  et Gesamt 482,35 € ; l'AZK est bien plafonné au Soll (Ist 10/10,
//  Aufbau —) ; le Lohn-Monat — l'écran d'où partent CSV, DATEV, PDF et
//  Excel — affiche 459,84 €. Le Mitarbeiter perdait le compte ET la
//  majoration. Famille (ii) : une valeur que personne ne lit — la même
//  forme que le n°224 (« payé par cet écran, jamais sorti par la porte »).
//
//  SOLL — Wortlaut 46 : « Zuschlag » — les heures au-delà du contrat sont
//  PAYÉES avec la majoration ÜZ (25 %, taux réglable) et ne vont PAS au
//  compte — jamais les deux à la fois. Invariant MONEY.
//  LA règle vit dans lib/lohn.js#ueberzeitZuschlagFuer — UNE autorité, lue
//  par le Nachweis, par berechneLohnMonat (module) et par l'écran legacy.
// ============================================================
import { describe, it, expect } from "vitest";
import { ueberzeitZuschlagFuer, statusWirkung } from "../../../lib/lohn.js";
import { kategorienAusDaten, nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, datevZeilen, csvMonat, maVerlauf } from "../logic.js";

// Les valeurs attendues se déduisent des RÉGLAGES (18 €/h, 25 %, Soll 10),
// jamais de l'implémentation : 15 h payées − 10 h de Soll = 5 h ; une heure
// majorée vaut 18 × 25 % = 4,50 € ; 5 h → 22,50 €.
const MONDAY_KW34 = new Date(2026, 7, 17);
const einsatz = (id, tag, isoDate) => ({
  id, name: "P-T48-UZ", date: new Date(isoDate + "T00:00:00"),
  monday: MONDAY_KW34, tag, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00",
  baustelle: "P-TEST48-ZUSCHLAG", wirk: statusWirkung(""),
});
const sdMit = (regime, extra = {}) => ({
  mitarbeiter: [{ id: "u1", name: "P-T48-UZ", vertrag: "teilzeit_80", ...(regime ? { ueberzeit: regime } : {}) }],
  loehne: { u1: { std: 18 } },
  vertragStunden: { teilzeit_80: 10 },
  ...extra,
});
const EINSAETZE = [einsatz("e1", 3, "2026-08-20"), einsatz("e2", 4, "2026-08-21")];

describe("n229 UNIT — ueberzeitZuschlagFuer : quand l'excédent se paie, et combien", () => {
  const vertrag = { id: "teilzeit_80", label: "Teilzeit 80 h", stunden: 10 };

  it("régime « zuschlag » + dépassement : 5 h × 18 € × 25 % = 22,50 €", () => {
    expect(ueberzeitZuschlagFuer({ vertrag, regel: "zuschlag", grundStunden: 15, satz: 18, prozent: 25 }))
      .toEqual({ stunden: 5, prozent: 25, summe: 22.5 });
  });

  it("régime « azk » : rien ici — l'excédent appartient au compte", () => {
    expect(ueberzeitZuschlagFuer({ vertrag, regel: "azk", grundStunden: 15, satz: 18, prozent: 25 })).toBeNull();
  });

  it("pas de dépassement, pas de ligne ; sans contrat non plus", () => {
    expect(ueberzeitZuschlagFuer({ vertrag, regel: "zuschlag", grundStunden: 10, satz: 18, prozent: 25 })).toBeNull();
    expect(ueberzeitZuschlagFuer({ vertrag: null, regel: "zuschlag", grundStunden: 15, satz: 18, prozent: 25 })).toBeNull();
  });

  it("contrat « ohne Zuschläge » (Cahier §6) : les heures se nomment, l'argent reste à 0", () => {
    expect(ueberzeitZuschlagFuer({ vertrag, regel: "zuschlag", erlaubt: false, grundStunden: 15, satz: 18, prozent: 25 }))
      .toEqual({ stunden: 5, prozent: 25, summe: 0 });
  });
});

describe("n229 KETTE — le même ÜZ aux deux bouts, et jusqu'à la porte DATEV", () => {
  const sd = sdMit("zuschlag");
  const res = berechneLohnMonat({ einsaetze: EINSAETZE, sd, konfig: {}, monat: "2026-08" });
  const row = res.rows.find((r) => r.name === "P-T48-UZ");

  it("la porte de la paie porte ENFIN la ligne ÜZ : 22,50 € dans Zuschläge et Brutto", () => {
    expect(row.uez).toMatchObject({ stunden: 5, prozent: 25, summe: 22.5 });
    expect(row.zuschlaege["Überzeit (ÜZ)"]).toMatchObject({ h: 5, eur: 22.5 });
    expect(row.zuschlagSum).toBe(22.5);
    expect(row.brutto).toBe(292.5);                      // 15 h × 18 € + 22,50 €
    expect(res.summe.brutto).toBe(292.5);
  });

  it("le Nachweis dit LE MÊME argent (moteur unique) — et l'AZK reste plafonné", () => {
    const nw = nachweisMonat({ monat: "2026-08", name: "P-T48-UZ", sd, einsaetze: EINSAETZE, kategorien: [] });
    expect(nw.lohnkosten.zuschlaege.uez).toMatchObject({ stunden: 5, summe: 22.5 });
    expect(nw.lohnkosten.zuschlaege.uez.summe).toBe(row.uez.summe);
    // « jamais les deux à la fois » : payé ici, donc PAS au compte.
    expect(nw.azk.ist).toBe(10);
    expect(nw.azk.aufbau).toBe(0);
  });

  it("DATEV et CSV sortent la majoration — le Steuerberater la voit", () => {
    const dz = datevZeilen(res, sd).filter((z) => z.name === "P-T48-UZ");
    const uezZeile = dz.find((z) => z.bezeichnung === "Überzeit (ÜZ)");
    expect(uezZeile).toMatchObject({ stunden: 5, betrag: 22.5 });
    expect(csvMonat(res, sd)).toContain("22.50");
  });

  it("le Verlauf du MOIS dit le même Brutto que le Lohn-Monat (n°225) — la semaine, elle, ne juge pas un seuil mensuel", () => {
    const vm = maVerlauf({ einsaetze: EINSAETZE, sd, konfig: {}, name: "P-T48-UZ", periode: "monat" });
    expect(vm.rows[0].uez).toMatchObject({ summe: 22.5 });
    expect(vm.rows[0].brutto).toBe(row.brutto);
    const vw = maVerlauf({ einsaetze: EINSAETZE, sd, konfig: {}, name: "P-T48-UZ", periode: "woche" });
    for (const g of vw.rows) expect(g.uez).toBeUndefined();
  });

  it("les catégories PAYÉES comptent dans le seuil — la même définition que le panneau Lohnkosten", () => {
    // grille : l'Urlaub d'un Teilzeit se paie (réglage n°104) → 15 + 8 = 23 h payées, ÜZ 13 h.
    const sdU = sdMit("zuschlag", { absenzRegeln: { teilzeit_80: { urlaub: true } } });
    const kats = kategorienAusDaten({ monat: "2026-08", ma: sdU.mitarbeiter[0],
      antraege: [{ status: "genehmigt", name: "P-T48-UZ", typ: "urlaub", von: "2026-08-24", bis: "2026-08-24" }] });
    const r2 = berechneLohnMonat({ einsaetze: EINSAETZE, sd: sdU, konfig: {}, monat: "2026-08",
      kategorienJeMa: new Map([["P-T48-UZ", kats]]) });
    expect(r2.rows[0].uez).toMatchObject({ stunden: 13, summe: 58.5 }); // 13 h × 4,50 €
  });

  it("DIFFÉRENTIEL régime « azk » : aucune ligne ÜZ à la porte, le compte reprend l'excédent", () => {
    const sdA = sdMit(null);                             // défaut = azk
    const rA = berechneLohnMonat({ einsaetze: EINSAETZE, sd: sdA, konfig: {}, monat: "2026-08" });
    expect(rA.rows[0].uez).toBeUndefined();
    expect(rA.rows[0].brutto).toBe(270);
    expect(datevZeilen(rA, sdA).find((z) => z.bezeichnung === "Überzeit (ÜZ)")).toBeUndefined();
    const nwA = nachweisMonat({ monat: "2026-08", name: "P-T48-UZ", sd: sdA, einsaetze: EINSAETZE, kategorien: [] });
    expect(nwA.azk.aufbau).toBe(5);                      // 15 − 10 : au compte, pas payé
    expect(nwA.lohnkosten.zuschlaege.uez.summe).toBe(0);
  });
});
