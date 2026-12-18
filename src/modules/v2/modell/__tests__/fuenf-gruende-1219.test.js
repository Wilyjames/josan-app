// V2 · C2-MODELL (compte 2, 19.12.2026) — concept 3.2 : les cinq raisons de revoir le passage du diagnostic à la décision,
// chacune prouvée sur les cas chiffrés du concept (3.2 A–E, essais 1–3 du 3.3). Données fictives, aucune écriture, aucun réseau.
import { describe, it, expect } from "vitest";
import { schichtSegment } from "../../kern/zeit.js";
import { grundA, grundB, grundC, grundD, grundE, fuenfGruende } from "../fuenfGruende.js";

const NACHT = schichtSegment("2026-10-12", "22:00", "06:00");
const post = (id, block, funktion = "SI") => ({ id, engagementId: block, block, funktion, segment: NACHT });
const agent = [{ id: "ma-x", funktionen: ["SI"] }];

describe("concept 3.2 A · les mêmes ressources soutiennent UNE réponse locale", () => {
  it("deux SI de 22 à 6 h sur A et B, un seul agent : lu par groupe 2 sur 2, en commun 1 sur 2", () => {
    const a = grundA({ posten: [post("p1", "A"), post("p2", "B")], kandidaten: agent });
    expect([a.lokal, a.gedeckt, a.fehlen, a.doppelt, a.stand]).toEqual([2, 1, 1, 1, "offen"]);
    expect(a.text).toBe("1 von 2 Posten gedeckt · 1 fehlen in 1 Block · 1 lokal doppelt gezählt");
  });
  it("trois postes dans un bloc, un candidat : 2 manquants dans 1 bloc en défaut", () => {
    const a = grundA({ posten: [post("p1", "A"), post("p2", "A"), post("p3", "A")], kandidaten: agent });
    expect([a.gedeckt, a.fehlen, a.bloeckeImDefizit]).toEqual([1, 2, 1]);
  });
  it("sans poste lu : « nicht gemessen », jamais « ok »", () => expect(grundA({}).stand).toBe("nicht gemessen"));
});

describe("concept 3.2 B · un stock de journées libres n'est pas une équipe simultanée", () => {
  const tage = ["2026-10-12", "2026-10-13"];
  it("deux SI ensemble 8 Std., l'un libre lundi, l'autre mardi : 2 journées libres, aucun jour commun", () => {
    const b = grundB({ tage, personen: 2, frei: { x: ["2026-10-12"], y: ["2026-10-13"] } });
    expect([b.personentage, b.gemeinsam, b.stand]).toEqual([2, [], "offen"]);
  });
  it("témoin : les deux libres lundi → lundi possible", () => {
    const b = grundB({ tage, personen: 2, frei: { x: ["2026-10-12"], y: ["2026-10-12"] } });
    expect([b.gemeinsam, b.stand]).toEqual([["2026-10-12"], "ok"]);
  });
});

describe("concept 3.2 C · l'hébergement se prouve nuit par nuit et personne par personne", () => {
  const buchung = [{ id: "b1", anreise: "2026-10-12", abreise: "2026-10-13", betten: 4, belegt: ["ma-x"] }];
  it("cinq nuits, une réservation d'une nuit : 1 sur 5 pour un occupant, 4 à traiter", () => {
    const c = grundC({ anreise: "2026-10-12", abreise: "2026-10-17", personen: 1 }, buchung);
    expect([c.nachgewiesen, c.benoetigt, c.zuKlaeren, c.stand]).toEqual([1, 5, 4, "offen"]);
  });
  it("quatre occupants, une seule nuitée-personne prouvée : 19 sur 20 à traiter", () => {
    const c = grundC({ anreise: "2026-10-12", abreise: "2026-10-17", personen: 4 }, buchung);
    expect([c.nachgewiesen, c.benoetigt, c.zuKlaeren]).toEqual([1, 20, 19]);
  });
});

describe("concept 3.2 D · le score d'une action n'est pas un gain mesuré", () => {
  it("un score seul : rang affiché, gain « nicht gemessen »", () => {
    const d = grundD({ score: 8 });
    expect([d.stand, d.gewinnMinuten, d.text]).toEqual(["nicht gemessen", null, "Rang 8 (kein Gewinn) · Gewinn nicht gemessen"]);
  });
  it("avant/après sur d'autres engagements : pas de gain annoncé", () => {
    expect(grundD({ vorher: { minuten: 0, einsaetze: ["e1"] }, nachher: { minuten: 480, einsaetze: ["e1", "e2"] } }).gewinnMinuten).toBeNull();
  });
  it("avant/après sur les mêmes engagements : « 8 Std. récupérables » mesurées", () => {
    const d = grundD({ score: 3, vorher: { minuten: 960, einsaetze: ["e1", "e2"] }, nachher: { minuten: 1440, einsaetze: ["e2", "e1"] } });
    expect([d.stand, d.gewinnMinuten, d.text]).toEqual(["ok", 480, "Rang 3 (kein Gewinn) · Gewinn vorher/nachher: 8 Std."]);
  });
});

describe("concept 3.2 E · le début d'une action et son résultat demandent deux preuves", () => {
  const schleife = { stand: "wirkt", gestartet: "2026-12-14", hebel: "bestaetigen", start_luecke: 10, luecke: 6 };
  it("Hebel starten, écart en baisse, rien d'exécuté : « offen », aucun gain", () => {
    const e = grundE({ schleife, operationen: [] });
    expect([e.stufe, e.stand, e.ausgefuehrt]).toEqual(["gestartet", "offen", false]);
  });
  it("exécution attestée sans mesure du résultat : « nicht gemessen » ; avec mesure : « ok »", () => {
    const op = { id: "op1", schluessel: "k1", status: "bestaetigt", antworten: [{ status: "bestaetigt", zeit: "2026-12-14T09:01:00Z" }] };
    const sansMesure = grundE({ schleife, operationen: [op] });
    const avecMesure = grundE({ schleife, operationen: [op], ergebnis: { gemessen: true } });
    expect([sansMesure.stufe, sansMesure.stand]).toEqual(["ausfuehrung_belegt", "nicht gemessen"]);
    expect([avecMesure.stufe, avecMesure.stand]).toEqual(["ergebnis_belegt", "ok"]);
    expect(grundE({ schleife, operationen: [{ ...op, status: "gesendet" }], ergebnis: { gemessen: true } }).stand).toBe("offen");
  });
});

describe("concept 3.2 · le contrôle complet avant décision", () => {
  it("rien de lu : non décidable, les cinq raisons ouvertes", () => {
    const f = fuenfGruende({});
    expect([f.entscheidbar, f.offen]).toEqual([false, ["A", "B", "C", "D", "E"]]);
  });
});
