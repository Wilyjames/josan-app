// ============================================================
//  14.11.2026 · P1 P23 (train 41, couloir LM) — QCM W1D.1 et W1D.3 du propriétaire, côté app.
//  W1D.1 : sous lohn:buero_ueberlappung_server (AN), la porte (bueroUeberlappungGrenze) refuse une ligne
//          qui en chevauche une autre de la même personne le même jour ; AUS = rien ne change.
//  W1D.3 : sous lohn:buero_einsatz_rueckfrage_1114 (AN), bueroRueckfragen pose la question
//          « am selben Tag eingeplant » ; AUS = aucune question neuve.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { LOHN_SCHALTER_1114 } from "../../../lib/lohnSchalter1114.js";
import { bueroUeberlappung, bueroUeberlappungGrenze, bueroRueckfragen, bueroEinsaetzeAmTag } from "../bueroPlausi.js";

const alt = [
  { id: "a", maId: "m1", datum: "2026-11-16", von: "08:00", bis: "12:00", stunden: 4 },
  { id: "b", maId: "m1", datum: "2026-11-16", von: "22:00", bis: "02:00", stunden: 4 },
  { id: "c", maId: "m1", datum: "2026-11-17", von: "08:00", bis: "12:00", stunden: 4, geloescht: true },
];
const sd = { mitarbeiter: [{ id: "m1", name: "Probe Eins" }] };
const einsaetze = [{ name: "Probe Eins", date: new Date("2026-11-16T00:00:00"), baustelle: "BS Nord", wirk: { zaehlt: true } }];
afterEach(() => { lohnEntscheidSetzen(LOHN_SCHALTER_1114.bueroUeberlappung, null); lohnEntscheidSetzen(LOHN_SCHALTER_1114.bueroEinsatzRueckfrage, null); });

describe("P1 P23 · W1D.1 la règle (pure)", () => {
  it("chevauchement le même jour, minuit compris ; pas avec une ligne supprimée, une autre personne ou soi-même", () => {
    expect(bueroUeberlappung(alt, { maId: "m1", datum: "2026-11-16", von: "11:00", bis: "13:00" })).toMatchObject({ id: "a" });
    expect(bueroUeberlappung(alt, { maId: "m1", datum: "2026-11-16", von: "23:00", bis: "01:00" })).toMatchObject({ id: "b" });
    expect(bueroUeberlappung(alt, { maId: "m1", datum: "2026-11-16", von: "12:00", bis: "16:00" })).toBe(null);   // bord à bord
    expect(bueroUeberlappung(alt, { maId: "m1", datum: "2026-11-17", von: "09:00", bis: "10:00" })).toBe(null);   // supprimée
    expect(bueroUeberlappung(alt, { maId: "m2", datum: "2026-11-16", von: "09:00", bis: "10:00" })).toBe(null);
    expect(bueroUeberlappung(alt, { id: "a", maId: "m1", datum: "2026-11-16", von: "09:00", bis: "10:00" })).toBe(null);
    expect(bueroUeberlappung(alt, { maId: "m1", datum: "2026-11-16", von: "", bis: "" })).toBe(null);   // heures seules
  });
});

describe("P1 P23 · W1D.1 la porte, AUS et AN", () => {
  const kandidat = { maId: "m1", datum: "2026-11-16", von: "11:00", bis: "13:00" };
  it("AUS (défaut) : la porte ne refuse pas — comme au gel", () => {
    expect(() => bueroUeberlappungGrenze(alt, kandidat)).not.toThrow();
  });
  it("AN : la porte refuse avec un texte lisible", () => {
    lohnEntscheidSetzen(LOHN_SCHALTER_1114.bueroUeberlappung, true);
    expect(() => bueroUeberlappungGrenze(alt, kandidat)).toThrow(/überschneidet sich mit 08:00–12:00/);
    expect(() => bueroUeberlappungGrenze(alt, { ...kandidat, von: "13:00", bis: "15:00" })).not.toThrow();
  });
});

describe("P1 P23 · W1D.3 la question « am selben Tag eingeplant »", () => {
  const frage = () => bueroRueckfragen({ alt: [], maId: "m1", datum: "2026-11-16", von: "13:00", bis: "15:00", einsaetze, sd });
  it("la liste des chantiers du jour", () => {
    expect(bueroEinsaetzeAmTag(einsaetze, sd, "m1", "2026-11-16")).toEqual(["BS Nord"]);
    expect(bueroEinsaetzeAmTag(einsaetze, sd, "m1", "2026-11-17")).toEqual([]);
    expect(bueroEinsaetzeAmTag([{ ...einsaetze[0], wirk: { zaehlt: false } }], sd, "m1", "2026-11-16")).toEqual([]);
  });
  it("AUS (défaut) : aucune question neuve", () => {
    expect(frage().map((f) => f.code)).not.toContain("einsatz");
  });
  it("AN : la question est posée", () => {
    lohnEntscheidSetzen(LOHN_SCHALTER_1114.bueroEinsatzRueckfrage, true);
    expect(frage()).toEqual(expect.arrayContaining([expect.objectContaining({ code: "einsatz", text: expect.stringContaining("BS Nord") })]));
  });
});
