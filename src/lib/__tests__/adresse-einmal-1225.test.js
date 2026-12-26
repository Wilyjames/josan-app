// 25.12.2026 — UNE ADRESSE INCONNUE SE DEMANDE UNE FOIS (LOTS-VILLE, ville ouverte). Adresses inventées, aucun réseau.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { GEO, geocodeMitGrund, adresseAusText, adressePruefen, cacheSchluessel } from "../geo.js";
import { _adresseEinmalVergessen, alsUnbekanntBekannt, UNBEKANNT_KEY, UNBEKANNT_TAGE, nominatimUrl } from "../adresseEinmal1225.js";
import { slug } from "../format.js";

let rufe, antwort, store;
const json = (o) => ({ status: 200, ok: true, json: async () => o });
const RIEN = { nominatim: () => json([]), photon: () => json({ features: [] }) };
const zahl = (d) => rufe.filter((u) => u.includes(d)).length;
const seiteNeu = () => { const s = store[UNBEKANNT_KEY]; _adresseEinmalVergessen(); if (s) store[UNBEKANNT_KEY] = s; for (const k of Object.keys(GEO)) delete GEO[k]; };
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"], shouldAdvanceTime: true, advanceTimeDelta: 400 });
  store = {}; rufe = []; antwort = { ...RIEN };
  vi.stubGlobal("localStorage", { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } });
  vi.stubGlobal("fetch", vi.fn(async (u) => { rufe.push(u); return antwort[u.includes("photon") ? "photon" : "nominatim"](); }));
  seiteNeu();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("adresse inconnue", () => {
  const A = "Erfundenweg 7, 00001 Nirgendheim";
  it("dix lectures : une demande par service, et « nicht gefunden »", async () => {
    for (let i = 0; i < 10; i++) expect(await adressePruefen(A)).toMatchObject({ status: "unbekannt", grund: null, beantwortet: true });
    expect(zahl("nominatim")).toBeLessThanOrEqual(2); expect(zahl("photon")).toBe(1);   // 2 : le texte entier, puis le lieu seul (simplifyAddr)
  });
  it("cinq écrans en même temps : une seule question", async () => {
    await Promise.all(Array.from({ length: 5 }, () => geocodeMitGrund("Leerort")));
    expect(zahl("nominatim")).toBe(1); expect(zahl("photon")).toBe(1);
  });
  it("la page rechargée ne redemande pas ; après sept jours, oui ; l'adresse n'est pas écrite en clair", async () => {
    await geocodeMitGrund("Leerort"); const n = rufe.length; seiteNeu();
    expect(await geocodeMitGrund("Leerort")).toEqual({ punkt: null, grund: null, beantwortet: true }); expect(rufe).toHaveLength(n);
    expect(store[UNBEKANNT_KEY]).not.toMatch(/leerort/i);
    vi.setSystemTime(Date.now() + UNBEKANNT_TAGE * 86400000 + 1000); seiteNeu(); await geocodeMitGrund("Leerort"); expect(rufe.length).toBeGreaterThan(n);
  });
  it("`adresseAusText` : pareil", async () => {
    for (let i = 0; i < 4; i++) expect(await adresseAusText("Leerort")).toMatchObject({ adresse: null, grund: null });
    seiteNeu(); expect(zahl("nominatim")).toBe(1); expect(zahl("photon")).toBe(1);
  });
});

describe("un service refuse", () => {
  it("Nominatim dit « rien », Photon refuse : Nominatim n'est plus redemandé, et ce n'est PAS « inconnue »", async () => {
    antwort.photon = () => ({ status: 429, ok: false, json: async () => ({}) });
    for (let i = 0; i < 6; i++) expect(await geocodeMitGrund("Leerort")).toEqual({ punkt: null, grund: "zu_viele_anfragen", beantwortet: true });
    expect(zahl("nominatim")).toBe(1); expect(zahl("photon")).toBe(2);   // le premier nouvel essai est immédiat, puis la pause
    expect(alsUnbekanntBekannt(await cacheSchluessel("geo:", slug("Leerort")))).toBe(false);
  });
  it("après la pause, le service revenu répond : l'adresse est trouvée", async () => {
    antwort.nominatim = () => ({ status: 503, ok: false, json: async () => ({}) }); antwort.photon = antwort.nominatim;
    for (let i = 0; i < 4; i++) expect((await geocodeMitGrund("Leerort")).grund).toBe("server");
    expect(zahl("nominatim")).toBe(2);
    antwort.nominatim = () => json([{ lat: "50", lon: "8" }]); vi.setSystemTime(Date.now() + 31_000);
    expect((await geocodeMitGrund("Leerort")).punkt).toEqual({ lat: 50, lon: 8 });
  });
  it("un seul refus : le nouvel essai part tout de suite", async () => {
    let n = 0; antwort.nominatim = () => (n++ ? json([{ lat: "50", lon: "8" }]) : { status: 503, ok: false, json: async () => ({}) }); antwort.photon = () => ({ status: 503, ok: false });
    expect((await geocodeMitGrund("Leerort")).grund).toBe("server"); expect((await geocodeMitGrund("Leerort")).punkt).toEqual({ lat: 50, lon: 8 });
  });
});

it("la question comparée par la cadence est EXACTEMENT celle de geo.js", async () => {
  await geocodeMitGrund("Leerort"); expect(rufe[0]).toBe(nominatimUrl("Leerort"));
});
