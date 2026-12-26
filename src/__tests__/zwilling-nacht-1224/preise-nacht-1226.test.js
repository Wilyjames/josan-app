// La nuit au serveur et l'app lisent les mêmes prix, par la même recette (preiseAus.js). Monde inventé, sans base.
import { describe, it, expect } from "vitest";
import { preiseHolen } from "../../../supabase/functions/zwilling-nacht/quellen.js";
import { STANDARDWERTE, standardSatz } from "../../modules/standardwerte/katalog.js";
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
  it("la table est vide (0 ligne, comme au test et en production) : les valeurs écrites dans l'app, les mêmes que la page ; jamais 0", async () => {
    const app = standardSatz([]);   // la page : standardwerte_lesen rend « werte: [] » → la même fonction (standardwerte/repository.js)
    for (const leer of [[], null]) {
      const P = await preiseHolen({ db: db({ standardwerte: async () => leer }), karte: { "standardwerte:rechnen_1223": "an" }, sd: { ...sd, preis: null }, weeks: [] });
      expect(P.standard).toEqual({ nacht: app.nacht.wert, fahrzeug: app.fahrzeug.wert }); expect(P.tarif).toMatchObject({ regel: "km_satz", kmSatz: app.kilometer.wert });
      expect([P.standard.nacht, P.standard.fahrzeug, P.tarif.kmSatz]).toEqual(["nacht", "fahrzeug", "kilometer"].map((k) => STANDARDWERTE.find((x) => x.key === k).wert)); expect(Math.min(P.standard.nacht, P.standard.fahrzeug, P.tarif.kmSatz)).toBeGreaterThan(0);
      expect(preisLeser(P)(wahl("m1"))).toBe(Math.round(100 * app.kilometer.wert * 100));   // 100 km aller et retour
    }
  });
  it("une source tombe : null, la nuit continue sans prix", async () => {
    for (const x of [{ appState: async () => { throw new Error("zu"); } }, { praefix: async () => { throw new Error("zu"); } }]) expect(await preiseHolen({ db: db(x), karte: {}, sd, weeks: [] })).toBe(null);
  });
});
