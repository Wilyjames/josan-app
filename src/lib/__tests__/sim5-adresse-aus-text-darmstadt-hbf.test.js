// ============================================================
//  SIM5 · 23.10.2026 — ORDRE DE LE PROPRIÉTAIRE (ses mots) : « si on ecrit par exemple
//  darmstadt hbf (le systeme doit connaitre l adresse en cherchant sur le
//  net).. si on ecrit fulda hbf.. le systeme cherche l adresse tout seule..
//  bref le systeme doit etre capable de tirer l adresse de ce qui est ecrit ».
//
//  Ce banc appelle le VRAI `adresseAusText` avec `fetch` remplace par des
//  reponses ENREGISTREES (forme Nominatim addressdetails=1 et Photon) : jamais
//  le vrai reseau. Il mesure : l adresse postale sort du texte court ; la
//  frontiere reste fermee (n°140) ; un refus se nomme et ne se met pas en
//  cache (S128-6) ; une adresse trouvee se garde et ne refait pas la question.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { adresseAusText, adresseFormen, adresseAusNominatim, ADRESSE_QUELLE } from "../geo.js";

const echterFetch = globalThis.fetch;
const antwort = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const NOMINATIM_DARMSTADT = [{
  lat: "49.8725", lon: "8.6290", name: "Darmstadt Hauptbahnhof",
  address: { railway: "Darmstadt Hauptbahnhof", road: "Am Hauptbahnhof", house_number: "20", postcode: "64293", city: "Darmstadt", country_code: "de" },
}];
const NOMINATIM_FULDA = [{
  lat: "50.5547", lon: "9.6840", name: "Fulda",
  address: { railway: "Fulda", road: "Am Bahnhof", postcode: "36037", town: "Fulda", country_code: "de" },
}];
const PHOTON_PARIS = { features: [{ geometry: { coordinates: [2.3522, 48.8566] },
  properties: { name: "Gare du Nord", street: "Rue de Dunkerque", postcode: "75010", city: "Paris", countrycode: "FR" } }] };

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { globalThis.fetch = echterFetch; vi.restoreAllMocks(); });

describe("le propriétaire 23.10 · l adresse se tire de ce qui est ecrit", () => {
  it("① « Darmstadt Hbf » rend l adresse postale complete, avec son point et sa source", async () => {
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("nominatim") ? NOMINATIM_DARMSTADT : { features: [] }));
    const r = await adresseAusText("Darmstadt Hbf");
    expect(r.grund).toBe(null);
    expect(r.adresse.anzeige).toBe("Darmstadt Hauptbahnhof, Am Hauptbahnhof 20, 64293 Darmstadt");
    expect(r.adresse).toMatchObject({ strasse: "Am Hauptbahnhof", hausnummer: "20", plz: "64293", ort: "Darmstadt" });
    expect(r.punkt).toEqual({ lat: 49.8725, lon: 8.629 });
    expect(r.quelle).toBe(ADRESSE_QUELLE.NOMINATIM);
    const url = String(globalThis.fetch.mock.calls[0][0]);
    expect(url, "l adresse detaillee est demandee, pas seulement le point").toContain("addressdetails=1");
    expect(url, "la frontiere est posee sur la question elle-meme").toContain("countrycodes=de");
  });

  it("② « Fulda Hbf » : une gare sans numero rend rue, code postal et ville, sans inventer un numero", async () => {
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("nominatim") ? NOMINATIM_FULDA : { features: [] }));
    const r = await adresseAusText("Fulda Hbf");
    expect(r.adresse.anzeige).toBe("Am Bahnhof, 36037 Fulda");
    expect(r.adresse.hausnummer).toBe("");
  });

  it("③ la frontiere reste fermee : Photon trouve Paris, l app ne le propose pas (n°140)", async () => {
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("photon") ? PHOTON_PARIS : []));
    const r = await adresseAusText("Gare du Nord");
    expect(r.adresse).toBe(null);
    expect(r.grund, "les sources ont repondu : c est un fait, pas un incident").toBe(null);
  });

  it("④ un 429 se nomme et ne se met pas en cache ; la question repart ensuite", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    const r1 = await adresseAusText("Mannheim Hbf");
    expect(r1.adresse).toBe(null);
    expect(r1.grund).toBe("zu_viele_anfragen");
    expect(Object.keys(MEM).some((k) => k.startsWith("geoadr:")), "rien de retenu apres un refus").toBe(false);
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("nominatim") ? NOMINATIM_DARMSTADT : { features: [] }));
    const r2 = await adresseAusText("Mannheim Hbf");
    expect(r2.adresse && r2.adresse.anzeige).toBeTruthy();
  });

  it("⑤ une adresse trouvee se garde : la deuxieme question ne part plus sur le reseau", async () => {
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("nominatim") ? NOMINATIM_DARMSTADT : { features: [] }));
    await adresseAusText("Darmstadt Hbf (cache)");
    const n = globalThis.fetch.mock.calls.length;
    const r = await adresseAusText("Darmstadt Hbf (cache)");
    expect(globalThis.fetch.mock.calls.length).toBe(n);
    expect(r.quelle).toBe(ADRESSE_QUELLE.CACHE);
    expect(r.adresse.anzeige).toBe("Darmstadt Hauptbahnhof, Am Hauptbahnhof 20, 64293 Darmstadt");
  });

  it("⑥ un texte vide ne pose aucune question", async () => {
    globalThis.fetch = vi.fn(async () => antwort(200, []));
    const r = await adresseAusText("   ");
    expect(r.grund).toBe("leer");
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("⑦ la forme : le nom du lieu ne se repete pas quand il est deja la rue ou la ville", () => {
    expect(adresseFormen({ name: "Darmstadt", strasse: "Rheinstr.", hausnummer: "5", plz: "64293", ort: "Darmstadt" })).toBe("Rheinstr. 5, 64293 Darmstadt");
    expect(adresseFormen({ name: "", strasse: "", hausnummer: "", plz: "", ort: "" })).toBe("");
    expect(adresseAusNominatim([{ lat: "1", lon: "2", address: { road: "Rue de Rivoli", postcode: "75004", city: "Paris", country_code: "fr" } }])).toBe(null);
  });
});
