// La nuit au serveur et l'app lisent les mêmes prix, par la même recette (preiseAus.js). Monde inventé, sans base.
import { describe, it, expect } from "vitest";
import { preiseHolen } from "../../../supabase/functions/zwilling-nacht/quellen.js";
import { preisLeser } from "../../modules/planspiel1215/host/plan1222/optimum/preise.js";
const sd = { mitarbeiter: [{ id: "m1", start: "Musterweg 1, 10115 Berlin" }, { id: "m2" }], baustellenAdr: { "Bau 1": "Probestr. 2, 10117 Berlin" }, preis: 2, verbrauch: 5 };
const LAGER = { "state:fuelreq": { anfragen: [40, 60, 50].map((km, i) => ({ id: `a${i}`, maId: "m1", kmEinfach: km, baustellen: ["Bau 1"] })), verbrauchRegeln: { wegToleranzProzent: 0 } } };
const db = (mehr = {}) => ({ appState: async (k) => (LAGER[k] ? JSON.stringify(LAGER[k]) : null), tuer: async () => null, praefix: async () => ({}), standardwerte: async () => [{ schluessel: "nacht", wert: 40 }], ...mehr });
const wahl = (id) => ({ wahl: [{ zustand: "bereit", baustelle: "Bau 1", besetzung: [{ neu: true, personId: id }] }] });
describe("les prix de la nuit", () => {
  it("médiane des Tankanfragen, règle du parc : 50 km aller, 5 l, 2 € → 10 € ; personne sans distance : null", async () => {
    const P = await preiseHolen({ db: db(), karte: {}, sd, weeks: [] }), preis = preisLeser(P);
    expect(P.km).toEqual([["m1", "Bau 1", 50]]); expect(P.standard).toBe(null); expect(preis(wahl("m1"))).toBe(1000); expect(preis(wahl("m2"))).toBe(null);
  });
  it("clé des Standardwerte allumée : la valeur de la Leitung, sinon celle de l'app", async () => {
    const P = await preiseHolen({ db: db(), karte: { "standardwerte:rechnen_1223": "an" }, sd, weeks: [] }); expect(P.standard).toEqual({ nacht: 40, fahrzeug: 85 });
  });
  it("une source tombe : null, la nuit continue sans prix", async () => {
    for (const x of [{ appState: async () => { throw new Error("zu"); } }, { praefix: async () => { throw new Error("zu"); } }]) expect(await preiseHolen({ db: db(x), karte: {}, sd, weeks: [] })).toBe(null);
  });
});
