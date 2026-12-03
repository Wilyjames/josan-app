// ============================================================
//  R3.5 · 28.10.2026 — Prod-Rundgang 3.4 (Deploy-Agent, Schreibungen
//  gesperrt): beim Öffnen schreibt die Geokodierung einer Adresse in den
//  Cache (geo:/route:/geoadr:, benannte Ausnahme `cache_fuellung`, einmal je
//  Adresse) — unter Sperre 45 Wiederholungen.
//  Quelle: `sSet` legt JEDE Schreibung vor dem Netz in die Ausstand-Datei
//  (doctrine B). Für einen Cache heißt das: ein Refus wird einmal neu
//  gesendet, ein abgebrochener Aufruf (`netz`) bei JEDEM Nachsenden — der
//  Sturm. Ein Cache wartet nicht (er füllt sich beim nächsten Lesen):
//   ① 403 → genau EIN Versuch, keine Datei, kein Papierkorb ;
//   ② Abbruch (Failed to fetch) → EIN Versuch, Nachsenden schickt nichts ;
//   ③ ein Nicht-Cache-Schlüssel bleibt wie vorher (Datei, Nachsenden) ;
//   ④ geo.js: nach einem Refus von Rechts wegen versucht die Sitzung keinen
//     weiteren Cache-Schlüssel (geparkt wie die Wächter), Neuladen inklusive.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

function welt() {
  const lager = new Map(); const sitzung = new Map();
  const zustand = { fehler: null };
  const versuche = [];
  const speicher = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.stubGlobal("localStorage", speicher(lager));
  vi.stubGlobal("sessionStorage", speicher(sitzung));
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get() { return null; },
      async set(key) { versuche.push(key); if (zustand.fehler) throw zustand.fehler(); return { version: 1 }; },
      subscribe() { return () => {}; },
    },
  });
  return { zustand, versuche };
}
const fehlerAus = (o) => () => Object.assign(new Error(o.message || "x"), o);
const TUNNEL = fehlerAus({ message: "Failed to fetch" });
const REFUS_403 = fehlerAus({ message: "bank: blockiert", status: 403, code: "42501" });

let U;
beforeEach(() => { vi.resetModules(); U = welt(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("R3.5 · Geo-Cache: kein Sturm nach Ablehnung", () => {
  it("① 403 auf geo: → ein Versuch, nichts in Datei oder Papierkorb", async () => {
    const S = await import("../storage.js");
    U.zustand.fehler = REFUS_403;
    await S.sSet("geo:abc", { lat: 49, lon: 8 }).catch(() => {});
    for (let i = 0; i < 4; i++) await S.ausstandSenden();
    expect(U.versuche.filter((k) => k === "geo:abc")).toHaveLength(1);
    expect(S.ausstehendeSchreibungen().some((x) => x.key === "geo:abc")).toBe(false);
    expect(S.verworfeneSchreibungen().some((x) => x.key === "geo:abc")).toBe(false);
  });
  it("② Abbruch auf route: → ein Versuch, das Nachsenden schickt nichts", async () => {
    const S = await import("../storage.js");
    U.zustand.fehler = TUNNEL;
    await S.sSet("route:xyz", 12.3).catch(() => {});
    U.zustand.fehler = TUNNEL;
    for (let i = 0; i < 5; i++) await S.ausstandSenden();
    expect(U.versuche.filter((k) => k === "route:xyz")).toHaveLength(1);
  });
  it("③ ein Nicht-Cache-Schlüssel wartet wie vorher in der Datei", async () => {
    const S = await import("../storage.js");
    U.zustand.fehler = TUNNEL;
    await S.sSet("state:tankbelegzuordnung", { B1: "F1" });
    expect(S.ausstehendeSchreibungen().find((x) => x.key === "state:tankbelegzuordnung")?.grund).toBe("netz");
  });
  it("④ geo.js parkt nach einem Refus die Sitzung, auch über ein Neuladen", async () => {
    vi.stubGlobal("fetch", async () => ({ json: async () => ({ routes: [{ distance: 12300 }] }) }));
    // 28.10.2026 · R3.5.5 (EXT-25) : le cache attend un geste dans le contenu — la clause le joue (`geoCacheGeste`), le reste inchangé.
    const geste = { isTrusted: true, target: { closest: () => true } };
    let G = await import("../geo.js");
    U.zustand.fehler = REFUS_403;
    await G.routeKm({ lat: 49, lon: 8 }, { lat: 49.1, lon: 8.1 }); G.geoCacheGeste(geste);
    await new Promise((r) => setTimeout(r, 10));
    await G.routeKm({ lat: 48, lon: 8 }, { lat: 48.1, lon: 8.1 }); G.geoCacheGeste(geste);
    await new Promise((r) => setTimeout(r, 10));
    expect(U.versuche.filter((k) => k.startsWith("route:"))).toHaveLength(1);
    vi.resetModules();   // Neuladen: Module frisch, sessionStorage bleibt
    G = await import("../geo.js");
    await G.routeKm({ lat: 47, lon: 8 }, { lat: 47.1, lon: 8.1 }); G.geoCacheGeste(geste);
    await new Promise((r) => setTimeout(r, 10));
    expect(U.versuche.filter((k) => k.startsWith("route:"))).toHaveLength(1);
  });
});
