// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 10-H1 — DIE GEOCODER-AUSWEICHREGEL.
//
//  Gemessen (docs/AUDIT-BUSINESS-2026-10-30/10-kraftstoff.md, H1) : online
//  blockierte die Tankanfrage jede Adresse, die der öffentliche Dienst nicht
//  bestätigte — auch wenn er nur gedrosselt (429) oder ausgefallen war. Der MA
//  um 5 Uhr kam mit richtiger Adresse nicht weiter ; offline (Flugmodus) ging
//  dieselbe Anfrage durch.
//
//  Die Regel jetzt (EINE, `adresseBlockiert`) : blockiert wird nur, wenn die
//  Adresse leer ist oder der Dienst GEANTWORTET hat, dass er sie nicht kennt
//  (`grund === null`). Ist er nicht erreichbar (`grund` gesetzt), geht es wie
//  offline weiter : « konnte gerade nicht geprüft werden — Berechnung folgt ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { adressePruefen, adresseBlockiert, GEO } from "../geo.js";

const echterFetch = globalThis.fetch;
const antwort = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(GEO)) delete GEO[k];
});
afterEach(() => { globalThis.fetch = echterFetch; vi.restoreAllMocks(); });

describe("10-H1 · ein stummer Dienst blockiert nicht", () => {
  it("429 : nicht blockiert", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    const r = await adressePruefen("Bahnhofstr. 5, 67346 Speyer");
    expect(r.status).toBe("unbekannt");
    expect(adresseBlockiert(r)).toBe(false);
  });
  it("Netz weg (fetch wirft) : nicht blockiert", async () => {
    globalThis.fetch = vi.fn(async () => { throw new TypeError("Failed to fetch"); });
    expect(adresseBlockiert(await adressePruefen("Hauptstr. 1, 68159 Mannheim"))).toBe(false);
  });
  it("der Dienst antwortet « kenne ich nicht » : blockiert", () => {
    expect(adresseBlockiert({ status: "unbekannt", grund: null })).toBe(true);
  });
  it("leer : blockiert ; geprüft : frei", () => {
    expect(adresseBlockiert({ status: "leer", grund: null })).toBe(true);
    expect(adresseBlockiert({ status: "geprueft", grund: null })).toBe(false);
  });
});

// ------------------------------------------------------------
//  DELTA nach K1-PRÜFER-C (#43 6527633462) — DIE GRENZE BLEIBT ZU (n°140).
//  `grund` sagte nur « eine Quelle hat versagt ». Hat danach eine andere
//  Quelle GEANTWORTET — Photon mit einem Treffer in Frankreich, oder « nichts
//  gefunden » —, ist die Adresse kein stummer Fall mehr : sie ist bekannt
//  unbekannt in Deutschland, und sie bleibt blockiert.
// ------------------------------------------------------------
describe("10-H1 Delta · Nominatim schweigt, eine andere Quelle antwortet", () => {
  const nominatim429_photonFR = vi.fn(async (url) => (String(url).includes("nominatim")
    ? antwort(429, {})
    : antwort(200, { features: [{ geometry: { coordinates: [2.36, 48.85] }, properties: { countrycode: "FR" } }] })));

  it("die Sonde : „10 Rue de Rivoli, 75004 Paris“, Nominatim 429, Photon FR → blockiert", async () => {
    globalThis.fetch = nominatim429_photonFR;
    const r = await adressePruefen("10 Rue de Rivoli, 75004 Paris");
    expect(r.status).toBe("unbekannt");
    expect(r.beantwortet, "Photon hat geantwortet").toBe(true);
    expect(adresseBlockiert(r), "n°140 : die Grenze bleibt zu").toBe(true);
  });
  it("Nominatim 429, Photon findet nichts → blockiert (eine Quelle hat geantwortet)", async () => {
    globalThis.fetch = vi.fn(async (url) => (String(url).includes("nominatim") ? antwort(429, {}) : antwort(200, { features: [] })));
    expect(adresseBlockiert(await adressePruefen("Gibtsnichtweg 999, 99999 Nirgendwo"))).toBe(true);
  });
  it("Nominatim 429, Photon DE → geprüft, frei", async () => {
    globalThis.fetch = vi.fn(async (url) => (String(url).includes("nominatim") ? antwort(429, {})
      : antwort(200, { features: [{ geometry: { coordinates: [8.43, 49.32] }, properties: { countrycode: "DE" } }] })));
    const r = await adressePruefen("Bahnhofstr. 5, 67346 Speyer");
    expect(r.status).toBe("geprueft");
    expect(adresseBlockiert(r)).toBe(false);
  });
  it("ALLE Quellen stumm → weiter nicht blockiert (die Ausweichregel bleibt)", async () => {
    globalThis.fetch = vi.fn(async () => antwort(503, {}));
    const r = await adressePruefen("Hauptstr. 1, 68159 Mannheim");
    expect(r.beantwortet).toBe(false);
    expect(adresseBlockiert(r)).toBe(false);
  });
});
