// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — AUD-D12-007 (Fahrgemeinschaft 7,0–
//  10,0 s à l'ouverture). Une des causes, MESURÉE ici en requêtes : chaque
//  adresse en jeu lisait son cache `geo:<empreinte>` par SA requête app_state,
//  à la file. Avec `geoCacheVorladen`, N adresses connues = UNE lecture
//  groupée, puis zéro requête par adresse (et aucun appel externe).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => null }));

let tisch, zaehler, alterWindow, alterFetch;
function speicher() {
  return {
    VIELE_MAX: 60,
    async get(k) { zaehler.get.push(k); const r = tisch.get(k); return r ? { ...r, da: true } : null; },
    async getViele(keys) { zaehler.viele.push(keys); const o = {}; for (const k of keys) if (tisch.has(k)) o[k] = { ...tisch.get(k), da: true }; return o; },
    async set(k, value) { const r = tisch.get(k); const v = ((r && r.version) || 0) + 1; tisch.set(k, { value, version: v }); return { version: v }; },
    subscribe() { return () => {}; },
  };
}

const { setDemo } = await import("../storage.js");
const { geocode, geoCacheVorladen, cacheSchluessel, GEO } = await import("../geo.js");
const { slug } = await import("../format.js");

const ADRESSEN = ["AUDIT-Str. 1, 68159 Mannheim", "AUDIT-Weg 2, 67346 Speyer", "AUDIT-Platz 3, 69117 Heidelberg",
  "AUDIT-Allee 4, 60311 Frankfurt", "AUDIT-Ring 5, 76131 Karlsruhe", "AUDIT-Gasse 6, 55116 Mainz"];

beforeEach(async () => {
  tisch = new Map(); zaehler = { get: [], viele: [], fetch: 0 };
  for (const k of Object.keys(GEO)) delete GEO[k];
  alterWindow = globalThis.window; alterFetch = globalThis.fetch;
  globalThis.window = { storage: speicher(), addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  globalThis.fetch = async () => { zaehler.fetch++; return { ok: true, json: async () => [] }; };
  setDemo(false);
  let i = 0;
  for (const a of ADRESSEN) {
    const k = await cacheSchluessel("geo:", slug(a));
    tisch.set(k, { value: JSON.stringify({ lat: 49 + i / 10, lon: 8 + i / 10 }), version: 1 }); i++;
  }
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  globalThis.fetch = alterFetch;
});

describe("AUD-D12-007 · le cache de géocodage se lit en UNE requête", () => {
  it("6 adresses connues : 1 lecture groupée, 0 lecture une par une, 0 appel externe", async () => {
    expect(await geoCacheVorladen(ADRESSEN)).toBe(6);
    const getAvant = zaehler.get.length;
    for (const a of ADRESSEN) expect(await geocode(a)).toBeTruthy();
    expect(zaehler.viele.length).toBe(1);
    expect(zaehler.get.length - getAvant, "aucune lecture une par une après le préchargement").toBe(0);
    expect(zaehler.get.filter((k) => k.startsWith("geo:")).length).toBe(0);
    expect(zaehler.fetch).toBe(0);
  });

  it("témoin (le chemin d'avant) : 6 adresses = 6 lectures une par une", async () => {
    for (const a of ADRESSEN) await geocode(a);
    expect(zaehler.get.filter((k) => k.startsWith("geo:")).length).toBe(6);
  });
});
