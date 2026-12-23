// M2 (C4-ABNAHME-3, 23.12.2026) — le serveur retire les pièces médicales à qui n'a pas `dokumente.medizinisch.select`, mais lui laisse les types.
// L'app comptait alors chaque visite comme MANQUANTE, l'affichait et la publiait pour tous. Tout est inventé.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mitNachweisErinnerungen, personenDeckungsLage, pflichtVorEinsatzFuerSchale } from "../deckungLage.js";
import { radarQuellenFuerSchale } from "../../verwaltung/radarSchale.js";
import { beurteilbareTypen, medizinAbwarten, medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, nurBeantwortet } from "../../verwaltung/medizinUrteil.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const JETZT = new Date("2026-10-01T09:00:00");
const MA = [{ id: "m-a", name: "A. Muster" }, { id: "m-e", name: "E. Muster" }];
const sieben = (f) => Array(7).fill(null).map(f);
const weeks = [{ tag: "12.10-18.10.26", monday: "2026-10-12T00:00:00.000Z", blocks: [{ addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), mat: [],
  days: sieben(() => ({ uhrzeit: "22:00 - 06:00", kunde: "Musterkunde", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" })),
  pers: MA.map((m) => ({ perDay: sieben((_, d) => ({ funktion: "150 SA", gemeldet: d < 2 ? m.name : "", abgerechnet: "", auto: "" })) })) }] }];
const TYPEN = [
  { id: "t-med", name: "Visite Muster", kategorie: "medizinisch", pflicht: true, voraussetzungFuerFunktionen: [] },
  { id: "t-ohne", name: "Ohne Kategorie Muster", pflicht: true, voraussetzungFuerFunktionen: [] },
  { id: "t-ord", name: "Schein Muster", kategorie: "schein", pflicht: true, voraussetzungFuerFunktionen: [] },
];
const DOKS = MA.flatMap((m) => ["t-med", "t-ohne"].map((t) => ({ id: `${t}-${m.id}`, mitarbeiterId: m.id, typId: t, ablaufAm: "2027-12-01", pruefung: { status: "geprueft" } })));
const voll = { dokumentTypen: TYPEN, maDokumente: DOKS, maFunktionen: {} };
const gekuerzt = { ...voll, maDokumente: [] };   // ce que le serveur donne sans le droit
const arg = (verwaltung) => ({ verwaltung, mitarbeiter: MA, weeks, stammdaten: { mitarbeiter: MA }, jetzt: JETZT });
const namen = (vw) => [...new Set(mitNachweisErinnerungen([], arg(vw)).map((x) => x.title))].sort();

beforeEach(() => { _readFromFuerBank({ "plansperre.haupt_1223": "aus" }); medizinZuruecksetzen(); });
afterEach(() => { medizinZuruecksetzen(); _readFromFuerBank({}); });

describe("M2 · une pièce médicale qu'on ne lit pas n'est pas une pièce qui manque", () => {
  it("avec le droit : rien ne manque de médical, l'ordinaire manquant est annoncé", () => {
    medizinProfilSetzen("verwaltung");
    expect(namen(voll)).toEqual(["Schein Muster"]);
  });
  it("avec le droit : une visite VRAIMENT absente reste annoncée", () => {
    medizinProfilSetzen("verwaltung");
    expect(namen(gekuerzt)).toEqual(["Ohne Kategorie Muster", "Schein Muster", "Visite Muster"]);
  });
  it.each(["teamleiter", "einsatzleiter", "qm"])("%s, sans le droit : aucun type médical jugé, l'ordinaire oui", (p) => {
    medizinProfilSetzen(p);
    expect(namen(gekuerzt)).toEqual(["Schein Muster"]);
    const codes = new Set(personenDeckungsLage(arg(gekuerzt)).faelle.map((f) => f.code));
    expect([...codes]).toEqual(["t-ord"]);
    expect((pflichtVorEinsatzFuerSchale(arg(gekuerzt)) || []).filter((x) => x.medizinisch)).toEqual([]);
  });
  it("la même lage mémorisée ne passe pas d'un profil à l'autre", () => {
    medizinProfilSetzen("verwaltung"); expect(namen(gekuerzt)).toContain("Visite Muster");
    medizinProfilSetzen("teamleiter"); expect(namen(gekuerzt)).toEqual(["Schein Muster"]);
    medizinProfilSetzen("verwaltung"); expect(namen(gekuerzt)).toContain("Visite Muster");
  });
  it("la liste des types : la même (identité) avec le droit, sans les médicaux sinon ; non lue reste non lue", () => {
    medizinProfilSetzen("verwaltung"); expect(beurteilbareTypen(TYPEN)).toBe(TYPEN);
    medizinProfilSetzen("teamleiter"); expect(beurteilbareTypen(TYPEN).map((t) => t.id)).toEqual(["t-ord"]); expect(beurteilbareTypen(null)).toBe(null);
  });
});

describe("M2 · « nicht planbar » : tant que le serveur n'a pas répondu, ce n'est pas « tout le monde »", () => {
  const radar = () => radarQuellenFuerSchale({ drole: "teamleiter", verwaltung: gekuerzt, stammdaten: { mitarbeiter: MA }, weeks, qualis: [], jetzt: new Date() });
  beforeEach(() => { _readFromFuerBank({}); });   // la Sperre générale allumée
  it("en route : la source manque (« nicht gemessen ») ; répondu : le vrai nombre", async () => {
    medizinRpcSetzen(async (fragen) => fragen.map(() => ({ planbar: true, gruende: [] })));
    medizinProfilSetzen("teamleiter");
    expect("maNichtPlanbar" in radar()).toBe(false);
    await medizinAbwarten();
    expect(radar().maNichtPlanbar).toBe(0);
  });
  it("refusé ou tombé : la source manque, jamais « alle »", async () => {
    medizinRpcSetzen(async () => { throw Object.assign(new Error("weg"), { code: "500" }); });
    medizinProfilSetzen("teamleiter"); radar(); await medizinAbwarten();
    expect("maNichtPlanbar" in radar()).toBe(false);
  });
  it("nurBeantwortet : une liste entièrement répondue passe telle quelle", () => {
    const l = [{ id: "a", gruende: [{ fehlt: true }] }];
    expect(nurBeantwortet(l)).toBe(l);
    expect(nurBeantwortet([...l, { id: "b", gruende: [{ nichtMoeglich: true }] }])).toBeUndefined();
  });
});
