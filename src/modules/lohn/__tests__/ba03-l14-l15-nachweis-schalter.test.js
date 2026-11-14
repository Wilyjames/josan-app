// M1.ba-03 · L14 / L15 (audit M2 lohn.md, BLOQUANTES, montants de paie) — derrière deux interrupteurs AUS.
//  L14 `lohn:nachweis_zuschlag_vertrag_tag` : passage à un contrat « _oz » le 16.10 → le Nachweis mettait à 0
//      les Zuschläge des jours d'AVANT (contrat de fin de mois) ; AN : le contrat du jour tranche, Nachweis = paie.
//  L15 `lohn:nachweis_feiertag_unbezahlte_schicht` : une Schicht que la paie ne compte pas (`lohnZaehltNicht`)
//      le 25.12 effaçait le férié payé du Vollzeit ; AN : le férié reste.
// Chaque cas : AUS = comportement d'aujourd'hui (rien ne change sans A), AN = attendu. DONNÉES INVENTÉES.
import "../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));   // T40 B (KS-05) : nachweis.js lit l'interrupteur dans schalterKarte, le même mock y est posé
import { normSd, statusWirkung, netMinutes, lohnVoll } from "../../../lib/lohn.js";
import { vertragWechsel } from "../../../lib/vertrag.js";
import { nachweisMonat, kategorienAusDaten, NACHWEIS_ZUSCHLAG_VERTRAG_TAG_SCHALTER, NACHWEIS_FEIERTAG_UNBEZAHLTE_SCHICHT_SCHALTER } from "../nachweis.js";

beforeEach(() => { schalter.an = {}; });

const nacht = (MA, iso) => { const monday = new Date(iso + "T00:00:00"), date = new Date(monday);
  return { id: "n-" + iso, name: MA.name, monday: monday.toISOString(), tag: 0, date, funktion: "100 SI", von: "22:00", bis: "06:00", net: netMinutes("22:00", "06:00", date), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };

describe("L14 · Zuschläge d'avant un changement de contrat en cours de mois", () => {
  const MA0 = { id: "x-5", name: "Ma Test", vertrag: "vollzeit_168" };
  const MA = { ...MA0, ...vertragWechsel(MA0, "teilzeit_80_oz", "2026-10-16") };
  const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } });

  it("les clés des interrupteurs", () => {
    expect(NACHWEIS_ZUSCHLAG_VERTRAG_TAG_SCHALTER).toBe("lohn:nachweis_zuschlag_vertrag_tag");
    expect(NACHWEIS_FEIERTAG_UNBEZAHLTE_SCHICHT_SCHALTER).toBe("lohn:nachweis_feiertag_unbezahlte_schicht");
  });
  it("AUS : comme aujourd'hui, NZ du Nachweis à 0", () => {
    const e = nacht(MA, "2026-10-05");
    expect(lohnVoll(SD, e, e.date).zu.sum).toBeGreaterThan(0);
    const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: [e], kategorien: [] });
    expect(n.lohnkosten.zuschlaege.nz.summe).toBe(0);
  });
  it("AN : NZ du 05.10 (Vollzeit) = la paie", () => {
    schalter.an[NACHWEIS_ZUSCHLAG_VERTRAG_TAG_SCHALTER] = true;
    const e = nacht(MA, "2026-10-05");
    const paie = lohnVoll(SD, e, e.date).zu.sum;
    const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: [e], kategorien: [] });
    expect(n.lohnkosten.zuschlaege.nz.summe).toBeCloseTo(paie, 2);
  });
  it("AN : une nuit du 19.10 (déjà sous _oz) reste sans Zuschlag, comme la paie", () => {
    schalter.an[NACHWEIS_ZUSCHLAG_VERTRAG_TAG_SCHALTER] = true;
    const e = nacht(MA, "2026-10-19");
    const paie = lohnVoll(SD, e, e.date).zu.sum;
    const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: [e], kategorien: [] });
    expect(n.lohnkosten.zuschlaege.nz.summe).toBeCloseTo(paie, 2);
    expect(n.lohnkosten.zuschlaege.nz.summe).toBe(0);
  });
  it("AN : sans changement de contrat, rien ne bouge (Vollzeit tout le mois)", () => {
    const e = nacht(MA0, "2026-10-05");
    const sd0 = normSd({ mitarbeiter: [MA0], loehne: { [MA0.id]: { std: 20 } } });
    const aus = nachweisMonat({ monat: "2026-10", name: MA0.name, sd: sd0, einsaetze: [e], kategorien: [] }).lohnkosten.zuschlaege.nz.summe;
    schalter.an[NACHWEIS_ZUSCHLAG_VERTRAG_TAG_SCHALTER] = true;
    const an = nachweisMonat({ monat: "2026-10", name: MA0.name, sd: sd0, einsaetze: [e], kategorien: [] }).lohnkosten.zuschlaege.nz.summe;
    expect(an).toBe(aus); expect(an).toBeGreaterThan(0);
  });
});

describe("L15 · une Schicht non payée n'efface pas le férié payé", () => {
  const MA = { id: "x-6", name: "Ma Test", vertrag: "vollzeit_168" };
  const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
  const schicht = (extra) => ({ id: "f1", name: MA.name, monday: new Date("2026-12-21T00:00:00").toISOString(), tag: 4, date: new Date("2026-12-25T00:00:00"), funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), ...extra });
  const feiertage = (e) => kategorienAusDaten({ monat: "2026-12", ma: MA, sd: SD, feiertage: [], heute: "2026-12-31", einsaetze: [e] }).filter((x) => x.kuerzel === "Feiertag").map((x) => x.datum);

  it("AUS : comme aujourd'hui, le 25.12 disparaît", () => {
    expect(feiertage(schicht({ lohnZaehltNicht: true }))).not.toContain("2026-12-25");
  });
  it("AN : le 25.12 reste Feiertag quand la Schicht ne se paie pas", () => {
    schalter.an[NACHWEIS_FEIERTAG_UNBEZAHLTE_SCHICHT_SCHALTER] = true;
    expect(feiertage(schicht({ lohnZaehltNicht: true }))).toContain("2026-12-25");
  });
  it("AN : une Schicht PAYÉE le 25.12 reste le travail (pas de journée Feiertag en plus, cas ①)", () => {
    schalter.an[NACHWEIS_FEIERTAG_UNBEZAHLTE_SCHICHT_SCHALTER] = true;
    expect(feiertage(schicht({}))).not.toContain("2026-12-25");
  });
});
