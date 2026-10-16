// ============================================================
//  BUGS-947 · L04 · S128-6 (constat du lot L10) — `src/lib/geo.js` DOIT
//  NOMMER SES ECHECS.
//
//  Un 429 (« trop de requetes, reessaie plus tard ») revenait indistinguable
//  d une adresse introuvable : les trois `catch{}` de `geocode` rendaient le
//  meme `null`. L ecran du carburant en fait « Adresse nicht gefunden oder
//  unvollstandig » et BLOQUE la demande : un salarie a qui OpenStreetMap n a
//  pas repondu s est fait dire que son adresse etait fausse.
//
//  Ce banc appelle le VRAI `geocodeMitGrund` / `adressePruefen`, avec `fetch`
//  remplace, et mesure les trois faits de la famille : la source REFUSE, la
//  source est ABSENTE, la source REPOND « rien ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { geocodeMitGrund, adressePruefen, geoGrundVonAntwort, GEO } from "../../../lib/geo.js";

const echterFetch = globalThis.fetch;
const antwort = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(GEO)) delete GEO[k];
});
afterEach(() => { globalThis.fetch = echterFetch; vi.restoreAllMocks(); });

describe("BUGS-947 L04 · S128-6 · la cause de l inconnu se distingue", () => {
  it("① un 429 n est pas une adresse introuvable : le motif se nomme", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    const r = await geocodeMitGrund("Bahnhofstr. 5, 67346 Speyer");
    expect(r.punkt).toBe(null);
    expect(r.grund, "« reessaie plus tard » n est pas « cette adresse n existe pas »")
      .toBe("zu_viele_anfragen");
  });

  it("② une source qui tombe (5xx) et une source qui se tait (reseau) se distinguent", async () => {
    globalThis.fetch = vi.fn(async () => antwort(503, {}));
    expect((await geocodeMitGrund("Hauptstr. 1, 68159 Mannheim")).grund).toBe("server");

    for (const k of Object.keys(GEO)) delete GEO[k];
    globalThis.fetch = vi.fn(async () => { throw new Error("getaddrinfo ENOTFOUND"); });
    expect((await geocodeMitGrund("Hauptstr. 2, 68159 Mannheim")).grund).toBe("netz");
  });

  it("③ les sources ONT repondu et aucune ne connait : c est un FAIT, pas un motif", async () => {
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("photon") ? { features: [] } : []));
    const r = await geocodeMitGrund("Nirgendweg 999, 00000 Nirgendwo");
    expect(r.punkt).toBe(null);
    expect(r.grund, "null veut dire « mesure, et negatif »").toBe(null);
  });

  it("④ un refus NE SE MET PAS EN CACHE — un incident de reseau ne condamne pas une adresse", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    await geocodeMitGrund("Bahnhofstr. 5, 67346 Speyer");
    expect(Object.keys(GEO).length, "rien de retenu apres un refus").toBe(0);

    globalThis.fetch = vi.fn(async (url) => antwort(200,
      String(url).includes("nominatim") ? [{ lat: "49.3167", lon: "8.4333" }] : { features: [] }));
    const zweite = await geocodeMitGrund("Bahnhofstr. 5, 67346 Speyer");
    expect(zweite.punkt, "la seconde tentative trouve").toEqual({ lat: 49.3167, lon: 8.4333 });
    expect(zweite.grund).toBe(null);
  });

  it("⑤ un point trouve par la SECONDE source efface le motif de la premiere", async () => {
    globalThis.fetch = vi.fn(async (url) => (String(url).includes("photon")
      ? antwort(200, { features: [{ properties: { countrycode: "de" }, geometry: { coordinates: [8.4333, 49.3167] } }] })
      : antwort(429, {})));
    const r = await geocodeMitGrund("Bahnhofstr. 5, 67346 Speyer");
    expect(r.punkt).toEqual({ lat: 49.3167, lon: 8.4333 });
    expect(r.grund, "une source qui a refuse n a plus rien a dire quand une autre repond").toBe(null);
  });

  it("⑥ adressePruefen porte le motif a cote, sans changer le vocabulaire de `status`", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    const refus = await adressePruefen("Bahnhofstr. 5, 67346 Speyer");
    expect(refus.status, "les trois ecrans qui le lisent ne connaissent que ces trois mots").toBe("unbekannt");
    expect(refus.grund).toBe("zu_viele_anfragen");
    expect(refus.geprueft, "rien n a ete mesure").toBe(false);

    for (const k of Object.keys(GEO)) delete GEO[k];
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("photon") ? { features: [] } : []));
    const nichtDa = await adressePruefen("Nirgendweg 999, 00000 Nirgendwo");
    expect(nichtDa.status).toBe("unbekannt");
    expect(nichtDa.grund, "mesure et negatif : aucun motif").toBe(null);
  });

  it("⑦ une reponse qui ne dit pas son etat n a pas refuse (F2 : aucune valeur inventee)", () => {
    expect(geoGrundVonAntwort({ json: async () => [] })).toBe(null);
    expect(geoGrundVonAntwort(null)).toBe("netz");
    expect(geoGrundVonAntwort({ ok: false })).toBe("abgelehnt");
    expect(geoGrundVonAntwort({ status: 200 })).toBe(null);
  });
});
