// ============================================================
//  HOTFIX 15.11 · LENTEUR (Kraftstoff › Verbrauch / Bericht) — les distances
//  d'une liste de trajets ne se lisent plus trois fois par trajet, à la file.
//  Mesuré au tour des écrans : state:fuelreq, puis geo:…, puis geo:… l'un
//  derrière l'autre (1,9 s jusqu'au calme). Adresses inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => null }));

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
const { setDemo } = await import("../../lib/storage.js");
const geo = await import("../../lib/geo.js");
const { slug } = await import("../../lib/format.js");

const HOF = "ERFUNDEN-Hof 1, 64283 Darmstadt";
const ZIELE = ["ERFUNDEN-Str. 2, 68159 Mannheim", "ERFUNDEN-Weg 3, 67346 Speyer", "ERFUNDEN-Platz 4, 69117 Heidelberg", "ERFUNDEN-Ring 5, 76131 Karlsruhe"];
const PAARE = ZIELE.map((z) => [HOF, z]);
const punkt = (i) => ({ lat: 49 + i / 10, lon: 8 + i / 10 });
const routeKey = (a, b) => geo.cacheSchluessel("route:", `${a.lat.toFixed(4)},${a.lon.toFixed(4)}_${b.lat.toFixed(4)},${b.lon.toFixed(4)}`);

beforeEach(async () => {
  tisch = new Map(); zaehler = { get: [], viele: [], fetch: 0 };
  for (const k of Object.keys(geo.GEO)) delete geo.GEO[k];
  alterWindow = globalThis.window; alterFetch = globalThis.fetch;
  globalThis.window = { storage: speicher(), addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  globalThis.fetch = async () => { zaehler.fetch++; return { ok: true, json: async () => ({}) }; };
  setDemo(false);
  tisch.set(await geo.cacheSchluessel("geo:", slug(HOF)), { value: JSON.stringify(punkt(0)), version: 1 });
  let i = 1;
  for (const z of ZIELE) {
    tisch.set(await geo.cacheSchluessel("geo:", slug(z)), { value: JSON.stringify(punkt(i)), version: 1 });
    tisch.set(await routeKey(punkt(0), punkt(i)), { value: JSON.stringify(10 * i + 0.5), version: 1 });
    i++;
  }
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  globalThis.fetch = alterFetch;
});

describe("s16 · Kraftstoff : les distances d'une liste de trajets en deux lectures groupées", () => {
  it("① 4 trajets connus : 2 lectures groupées, puis 0 lecture une par une et 0 appel externe", async () => {
    expect(await geo.distanzenVorladen(PAARE)).toBe(4);
    expect(zaehler.viele.length).toBe(2);
    expect(zaehler.viele[0].every((k) => k.startsWith("geo:"))).toBe(true);
    expect(zaehler.viele[1].every((k) => k.startsWith("route:"))).toBe(true);
    const avant = zaehler.get.length;
    let i = 1;
    for (const [von, nach] of PAARE) { expect(await geo.distanceKm(von, nach)).toBe(10 * i + 0.5); i++; }
    expect(zaehler.get.length - avant).toBe(0);
    expect(zaehler.fetch).toBe(0);
  });

  it("② témoin (le chemin d'avant) : 4 trajets = 9 lectures une par une, à la file", async () => {
    for (const [von, nach] of PAARE) await geo.distanceKm(von, nach);
    expect(zaehler.get.filter((k) => k.startsWith("geo:")).length).toBe(5);     // le départ une fois (mémoire), 4 arrivées
    expect(zaehler.get.filter((k) => k.startsWith("route:")).length).toBe(4);
    expect(zaehler.viele.length).toBe(0);
  });

  it("③ une adresse inconnue du cache n'invente rien : sa route n'est pas demandée, le chemin d'avant la prend", async () => {
    expect(await geo.distanzenVorladen([[HOF, "ERFUNDEN-Unbekannt 9, 99999 Nirgendwo"], ...PAARE.slice(0, 1)])).toBe(1);
    expect(zaehler.viele[1].length).toBe(1);
    expect(await geo.distanzenVorladen([])).toBe(0);
    expect(await geo.distanzenVorladen([["", HOF]])).toBe(0);
  });

  it("④ l'écran du Kraftstoff prépare ses distances avant la boucle", () => {
    const q = readFileSync(new URL("../../modules/kraftstoff/hooks.js", import.meta.url), "utf8");
    expect(q).toMatch(/const geo = await import\("\.\.\/\.\.\/lib\/geo\.js"\); try \{ await geo\.distanzenVorladen\(paare\); \} catch \{[^}]*\}[^\n]*\n\s+for \(const \[von, nach\] of paare\) \{/);
  });
});
