// ============================================================
//  l-f12 (11.11.2026) — UNE DISTANCE ESTIMÉE NE SE MET PAS EN CACHE.
//
//  `routeKm` demande la route à OSRM ; quand la source ne répond pas (panne,
//  429, corps illisible) il rend l'ESTIMATION « vol d'oiseau × 1,3 ». C'est
//  voulu. Mais il ÉCRIVAIT cette estimation dans le cache (mémoire + magasin
//  `route:…`) : un incident de réseau condamnait le trajet à sa distance
//  estimée pour toujours — la source, revenue, n'était plus jamais interrogée.
//  C'est la règle déjà écrite pour le géocodage (S128-6) : « UN REFUS NE SE
//  MET PAS EN CACHE ». Seule une distance RÉPONDUE par la source s'écrit.
//  Coordonnées inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { routeKm, hav, GEO, geoCacheGeste } from "../../geo.js";

const A = { lat: 50.1234, lon: 8.6543 }, B = { lat: 50.4321, lon: 8.9876 };
const SCHAETZUNG = Math.round(hav(A, B) * 1.3 * 10) / 10;
const osrm = (meter) => ({ status: 200, ok: true, json: async () => ({ routes: [{ distance: meter }] }) });
const routeKeys = () => Object.keys(MEM).filter((k) => k.startsWith("route:"));

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(GEO)) delete GEO[k];
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("routeKm · l'estimation n'est pas une réponse", () => {
  it("la source tombe, puis revient : la vraie distance remplace l'estimation", async () => {
    vi.stubGlobal("fetch", async () => { throw new Error("Bank: Netz"); });
    expect(await routeKm(A, B), "pendant la panne : l'estimation, comme hier").toBe(SCHAETZUNG);
    if (typeof geoCacheGeste === "function") await geoCacheGeste();
    expect(routeKeys(), "rien n'est écrit au magasin pour une estimation").toEqual([]);
    vi.stubGlobal("fetch", async () => osrm(61234));
    expect(await routeKm(A, B), "la source est revenue : elle est interrogée").toBe(61.2);
  });
  it("un 429 ou un corps sans route : estimation rendue, pas gardée", async () => {
    vi.stubGlobal("fetch", async () => ({ status: 429, ok: false, json: async () => ({ message: "Too Many Requests" }) }));
    expect(await routeKm(A, B)).toBe(SCHAETZUNG);
    vi.stubGlobal("fetch", async () => osrm(61234));
    expect(await routeKm(A, B)).toBe(61.2);
  });
  it("une distance RÉPONDUE se garde : la source n'est plus interrogée", async () => {
    let n = 0;
    vi.stubGlobal("fetch", async () => { n += 1; return osrm(61234); });
    expect(await routeKm(A, B)).toBe(61.2);
    expect(await routeKm(A, B)).toBe(61.2);
    expect(n).toBe(1);
  });
});
