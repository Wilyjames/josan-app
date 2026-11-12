// BANC (vert sur la prod 145305cc56, la faute est corrigée) : une Kraftstoff-Anfrage liée à une Schicht d'UNE semaine est comptée dans le dossier du chantier
// de TOUTES les semaines (même nom de Baustelle) — à verdir par la correction dans
// src/modules/kraftstoff/logic.js:1471 (fonction `kraftstoffProBaustelle`, prédicat `passt`).
//
// PARCOURS 023 (Einsatzleiter · Kraftstoff), vu au build local (compte p-rolle-einsatzleiter, monde de banc) :
// une Fahrt genehmigt de Dorian Hellmann pour sa Schicht de KW 46 à « Güterbahnhof Karlsruhe » (62 km) apparaît
// dans Disposition › Baustellen-Postfach › Karlsruhe Gbf en KW 29, KW 30, KW 31 … KW 46 — « 62 km · 5 L ·
// Ausgabe (1) » dans chacune des 25 semaines du chantier ; idem au Wochenplan (« Σ Verbrauch … genehmigte
// Fahrt », App.jsx:11083). Le Leitstand Kraftstoff, lui, la compte une fois, en KW 46. Cause : le canal 2 (le
// NOM de la Baustelle) ne regarde pas la semaine, même quand l'Anfrage dit sa Schicht (`schichtId` =
// `${weekTag}_${bi}_${d}_${p}`). Monde INVENTÉ.
import { describe, it, expect } from "vitest";
import { kraftstoffProBaustelle } from "../../modules/kraftstoff/logic.js";
import { postfachKraftstoff } from "../../modules/dateien/logic.js";

const KW46 = "08.11-14.11.26", KW29 = "13.07-19.07.26";
const FAHRT = { id: "p023-a", maId: "p023-ma", name: "P023 Fahrer", status: "beleg_erhalten",
  schichtId: `${KW46}_0_0_0`, schichtInfo: { baustelle: "Güterbahnhof Karlsruhe", tagLabel: "Montag" },
  zielAdresse: "Güterbahnhof Karlsruhe", kmBerechnet: 62, betragFreigegeben: 20 };
// une Fahrt SANS Schicht (besondere Fahrt) : le nom reste son seul lien — elle doit continuer à compter
const BESONDERE = { id: "p023-b", status: "angenommen", besonderheit: true, zielAdresse: "Güterbahnhof Karlsruhe",
  kmBerechnet: 10, betragFreigegeben: 4 };
const FUEL = { anfragen: [FAHRT, BESONDERE], transaktionen: [], belege: [] };
const kasten = (weekTag) => ({ key: `${weekTag}|0`, weekTag, bi: 0, title: "Karlsruhe Gbf", addr: "Güterbahnhof Karlsruhe", anrs: [] });
const rufe = (weekTag) => kraftstoffProBaustelle(FUEL, { namen: ["Karlsruhe Gbf", "Güterbahnhof Karlsruhe"], weekTag, bi: 0, tankbelegZuordnung: {}, verbrauch: 8 });

describe("PARCOURS 023 · le dossier Kraftstoff d'un chantier ne compte que SA semaine", () => {
  it("témoin : dans la semaine de la Schicht (KW 46), la Fahrt compte (62 km + la besondere Fahrt)", () => {
    const kf = rufe(KW46);
    expect(kf.anfragen.map((a) => a.id).sort()).toEqual(["p023-a", "p023-b"]);
    expect(kf.km).toBe(72);
  });
  it("témoin : une besondere Fahrt sans Schicht reste rattachée par le nom", () => {
    expect(rufe(KW29).anfragen.map((a) => a.id)).toContain("p023-b");
  });
  it("ROUGE : dans une AUTRE semaine du même chantier (KW 29), la Fahrt de la Schicht KW 46 ne compte pas", () => {
    const kf = rufe(KW29);
    expect(kf.anfragen.map((a) => a.id)).not.toContain("p023-a");
    expect(kf.km).toBe(10);
  });
  it("ROUGE : le Baustellen-Postfach KW 29 ne montre pas « 62 km » d'une Fahrt de KW 46", () => {
    const pf = postfachKraftstoff(FUEL, kasten(KW29), {}, 8);
    expect(pf.anfragenAnzahl).toBe(1);
    expect(pf.km).toBe(10);
  });
});
