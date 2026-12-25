// ============================================================
//  n°202 (lot neuf sur T6, 23.11.2026, M8.p3 ; reprise de la nuit du 21.11) — UNE REPRISE AU LIEU DE TROIS,
//  derrière `netz:lese_reprise_einmal_1123` (src/data/leseReprise.js).
//  Le VRAI client de l'app (src/supabase.js, postgrest-js réel), la VRAIE
//  carte des interrupteurs (backendFlag), un `fetch` de banc, l'horloge de
//  vitest. Aucun réseau. DONNÉES INVENTÉES.
//  ROUGE sur la base (T6 bc5ec4aa54) : « an » ne change rien, 4 appels, 7 s.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { SAMMLER_SCHALTER, FENSTER_MS, FENSTER_SCHWACH_MS } from "../../data/leseSammler.js";

const SCHALTER = "netz:lese_reprise_einmal_1123";
let SB; let BF;
let antwort = () => new Response("{}", { status: 200 });
const aufrufe = [];   // { ms, retry } par appel RÉSEAU
let t0 = 0;
const jwt = ["e30", Buffer.from(JSON.stringify({ sub: "00000000-0000-4000-8000-000000002020", role: "authenticated" })).toString("base64url"), "x"].join(".");
const json = { "content-type": "application/json" };
const gefallen = (status, extra) => () => new Response(JSON.stringify({ message: "bank: Lesung gefallen" }), { status, headers: { ...json, ...(extra || {}) } });

beforeAll(async () => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "bank.staging.localhost" }, localStorage: globalThis.localStorage });
  vi.stubEnv("VITE_SUPABASE_URL_STAGING", "https://bank.supabase.co");
  vi.stubEnv("VITE_SUPABASE_KEY_STAGING", "sb_publishable_bank");
  vi.stubGlobal("fetch", (u, o) => {
    const url = String((u && u.url) || u);
    if (url.includes("/rest/v1/")) {
      const h = (o && o.headers) || {}; const lies = (n) => (typeof h.get === "function" ? h.get(n) : h[n] ?? h[n.toLowerCase()]);
      aufrufe.push({ ms: Date.now() - t0, retry: lies("X-Retry-Count") ?? null });
    }
    return antwort(url);
  });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  SB = await import("../../supabase.js");
  BF = await import("../../data/backendFlag.js");
}, 60000);
afterAll(() => { BF._readFromFuerBank(null); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
beforeEach(() => { vi.useFakeTimers(); aufrufe.length = 0; t0 = Date.now(); });
afterEach(() => { vi.useRealTimers(); });

// 25.12 : le lecteur groupé (netz:lese_sammler_1225, AN) attend sa fenêtre avant chaque départ ; la reprise se mesure sans lui, puis avec lui (dernier bloc)
const OHNE_SAMMLER = { verwaltung: "kv", [SAMMLER_SCHALTER]: "aus" };
const karte = (wert, basis = OHNE_SAMMLER) => BF._readFromFuerBank(wert === undefined ? basis : { ...basis, [SCHALTER]: wert });
const lesen = () => SB.supabase.from("app_state").select("value,version,updated_at").eq("key", "state:verwaltung")
  .setHeader("Authorization", "Bearer " + jwt).maybeSingle();
async function messen(bisMs, lauf = lesen) {
  aufrufe.length = 0; t0 = Date.now();
  let fertigNach = null; let ergebnis = null;
  const p = lauf().then((r) => { fertigNach = Date.now() - t0; ergebnis = r; });
  for (let ms = 0; ms < bisMs; ms += 250) await vi.advanceTimersByTimeAsync(250);
  await p;
  return { fertigNach, ergebnis, ms: aufrufe.map((a) => a.ms), retry: aufrufe.map((a) => a.retry) };
}

describe("n°202 · TÉMOIN — AUS = aujourd'hui : 3 reprises, 1 s · 2 s · 4 s", () => {
  for (const [nom, wert] of [["absente", undefined], ["\"\"", ""], ["\"aus\"", "aus"], ["\"ein\"", "ein"], ["true", true], ["\"AN\"", "AN"]]) {
    it(`carte ${nom} : un 503 part 4 fois, l'erreur après 7 s`, async () => {
      karte(wert); antwort = gefallen(503);
      const m = await messen(9000);
      expect(m.ms).toEqual([0, 1000, 3000, 7000]);
      expect(m.fertigNach).toBe(7000);
      expect(m.ergebnis.status).toBe(503);
    }, 30000);
  }
});

describe("n°202 · AN (« an » seul allume) : UNE reprise", () => {
  it("503 qui dure : 2 appels réseau (0 s, +1 s), l'erreur après 1 s — la MÊME qu'après 7 s sous AUS", async () => {
    antwort = gefallen(503);
    karte("aus"); const aus = await messen(9000);
    karte("an"); const an = await messen(9000);
    expect(an.ms, "appels réseau sous AN").toEqual([0, 1000]);
    expect(an.retry).toEqual([null, "1"]);
    expect(an.fertigNach, "les deux reprises servies sans réseau ne coûtent que deux tours d'horloge").toBeGreaterThanOrEqual(1000); expect(an.fertigNach).toBeLessThanOrEqual(1010);
    expect(an.ergebnis, "même erreur, même statut, même forme").toEqual(aus.ergebnis);
    expect(an.ergebnis.status).toBe(503);
    expect(an.ergebnis.error.message).toBe("bank: Lesung gefallen");
  }, 30000);

  it("520 qui dure : pareil, 2 appels, 1 s", async () => {
    karte("an"); antwort = gefallen(520);
    const m = await messen(9000);
    expect(m.ms).toEqual([0, 1000]); expect(m.fertigNach).toBeLessThanOrEqual(1010); expect(m.ergebnis.status).toBe(520);
  }, 30000);

  it("un 503 d'une seconde est ABSORBÉ : 2 appels, aucune erreur", async () => {
    karte("an"); let n = 0;
    antwort = () => (++n === 1 ? gefallen(503)() : new Response(JSON.stringify({ value: "{}", version: 1, updated_at: "2026-11-21T00:00:00Z" }), { status: 200, headers: json }));
    const m = await messen(3000);
    expect(m.ms).toEqual([0, 1000]); expect(m.fertigNach).toBe(1000);
    expect(m.ergebnis.error).toBeNull(); expect(m.ergebnis.data.version).toBe(1);
  }, 30000);

  it("le Retry-After du serveur garde la main sur l'attente de la reprise", async () => {
    karte("an"); antwort = gefallen(503, { "Retry-After": "2" });
    const m = await messen(9000);
    expect(m.ms).toEqual([0, 2000]); expect(m.fertigNach).toBeGreaterThanOrEqual(2000); expect(m.fertigNach).toBeLessThanOrEqual(2010);
  }, 30000);

  it("rejet du réseau qui dure : 2 appels, la main après 1 s", async () => {
    karte("an"); antwort = () => Promise.reject(new TypeError("Failed to fetch"));
    const m = await messen(9000);
    expect(m.ms).toEqual([0, 1000]); expect(m.fertigNach).toBe(1000);
    expect(m.ergebnis.error).toBeTruthy(); expect(m.ergebnis.status).toBe(0);
  }, 30000);

  it("deux lectures de suite : la seconde repart au réseau (rien de gardé d'une panne à l'autre)", async () => {
    karte("an"); antwort = gefallen(503);
    await messen(3000);
    antwort = () => new Response(JSON.stringify({ value: "{}", version: 2, updated_at: "2026-11-21T00:00:00Z" }), { status: 200, headers: json });
    const m = await messen(1000);
    expect(m.ms).toEqual([0]); expect(m.ergebnis.error).toBeNull(); expect(m.ergebnis.data.version).toBe(2);
  }, 30000);
});

describe("n°202 · ce qui n'est PAS rejoué ne change pas (AUS comme AN)", () => {
  for (const wert of ["aus", "an"]) {
    for (const status of [500, 401, 408]) {
      it(`${wert} · ${status} : UN appel, l'erreur tout de suite`, async () => {
        karte(wert); antwort = gefallen(status);
        const m = await messen(1500);
        expect(m.ms).toEqual([0]); expect(m.fertigNach).toBeLessThan(250); expect(m.ergebnis.status).toBe(status);
      }, 30000);
    }
    it(`${wert} · une RPC (POST) répondue 503 : UN appel`, async () => {
      karte(wert); antwort = gefallen(503);
      const m = await messen(1500, () => SB.supabase.rpc("bank_gibt_es_nicht", {}).setHeader("Authorization", "Bearer " + jwt));
      expect(m.ms).toEqual([0]); expect(m.ergebnis.status).toBe(503);
    }, 30000);
  }
});

describe("avec le lecteur groupé (AN en production) : autant d'appels, chacun après sa fenêtre", () => {
  const MIT = { verwaltung: "kv" };   // la clé absente vaut AN
  it("503 qui dure : 4 appels sous AUS, 2 sous AN, la même erreur ; chaque départ attend au plus sa fenêtre", async () => {
    antwort = gefallen(503);
    for (const [wert, pausen] of [["aus", [0, 1000, 2000, 4000]], ["an", [0, 1000]]]) {
      karte(wert, MIT); const m = await messen(12000);
      expect(m.ms, wert).toHaveLength(pausen.length); expect(m.ergebnis.status).toBe(503);
      m.ms.forEach((x, i) => { const warte = x - (i ? m.ms[i - 1] : 0) - pausen[i]; expect(warte, `${wert}, appel ${i + 1}`).toBeGreaterThanOrEqual(FENSTER_MS); expect(warte, `${wert}, appel ${i + 1}`).toBeLessThanOrEqual(FENSTER_SCHWACH_MS); });
    }
  }, 30000);
});
