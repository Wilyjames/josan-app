// ============================================================
//  R3.4 · 27.10.2026 — DER GEO-CACHE SCHREIBT HÖCHSTENS EINMAL JE ADRESSE.
//
//  Prod-3.3-Rundgang, lesend: 70 × POST app_state geo:<hash> beim bloßen
//  Öffnen (Fahrgemeinschaft, Unterkunft, Kraftstoff, Plan …). Koordinator-
//  Entscheid: der Cache bleibt (Nominatim-Grenze), aber
//   ① höchstens EIN Schreibversuch je Adresse und Seite — auch wenn der
//     Versuch scheitert (gesperrt) und auch bei zwei gleichzeitigen Rechnungen ;
//   ② ohne Dispo-Profil (Mitarbeiter, unbekannter Code) nur im Speicher.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const RUFE = [];
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async () => undefined,
    sSet: (k) => { RUFE.push(k); return Promise.reject(new Error("bank: blockiert " + k)); } };
});

const { geocode, GEO, routeKm, geoCacheGeste } = await import("../geo.js");
// 28.10.2026 · R3.5.5 (EXT-25) : le cache attend un geste dans le contenu — ① le joue après chaque calcul ; « un essai par adresse » est inchangé.
const geste = () => geoCacheGeste({ isTrusted: true, target: { closest: () => true } });
const { setVerlaufAkteur } = await import("../verlauf.js");
const echterFetch = globalThis.fetch;

beforeEach(() => {
  RUFE.length = 0;
  for (const k of Object.keys(GEO)) delete GEO[k];
  globalThis.fetch = vi.fn(async (url) => ({ json: async () => (String(url).includes("nominatim")
    ? [{ lat: "49.4875", lon: "8.4660" }] : { routes: [{ distance: 12345 }] }) }));
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { globalThis.fetch = echterFetch; setVerlaufAkteur(null); vi.restoreAllMocks(); });

describe("R3.4 · Geo-Cache: ein Versuch je Adresse", () => {
  it("① gesperrt, zwei gleichzeitige Rechnungen und ein Neuladen des Speichers → EIN Versuch", async () => {
    setVerlaufAkteur({ name: "F", rolle: "fahrgemeinschaft", drole: "fahrgemeinschaft" });
    await Promise.all([geocode("Bahnhofstr. 5, 67346 Speyer"), geocode("Bahnhofstr. 5, 67346 Speyer")]); geste();
    for (const k of Object.keys(GEO)) delete GEO[k];   // nächste Ansicht: Speicher weg, Cache-Treffer fehlt (gesperrt)
    await geocode("Bahnhofstr. 5, 67346 Speyer"); geste();
    expect(RUFE.filter((k) => k.startsWith("geo:"))).toHaveLength(1);
  });

  it("② Mitarbeiter: kein Versuch, Wert im Speicher", async () => {
    setVerlaufAkteur({ name: "A", rolle: "mitarbeiter", drole: "mitarbeiter" });
    const p = await geocode("Hauptstr. 1, 68161 Mannheim");
    await routeKm({ lat: 49.1, lon: 8.1 }, { lat: 49.2, lon: 8.2 });
    expect(p).toBeTruthy();
    expect(RUFE).toEqual([]);
  });
});
