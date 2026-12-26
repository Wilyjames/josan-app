// ============================================================
//  n°145 (nuit 21.11.2026, M8.personal) — MESURE, PAS UN CORRECTIF.
//  Ce banc DÉCRIT l'app d'aujourd'hui et passe au VERT. Il ne demande rien.
//
//  Constat au navigateur (build, monde de banc local, Personal ouvert à
//  froid, lecture de state:verwaltung répondue 503) : l'écran reste en
//  squelette (« Wird geladen … » pour le lecteur d'écran, aucun message)
//  8,5 s à 13,8 s, puis se peint depuis le dernier état connu avec le
//  bandeau « Quelle fehlt ».
//
//  CAUSE mesurée ici : @supabase/postgrest-js rejoue SEUL tout GET répondu
//  503 ou 520 — 3 reprises, attentes 1 s · 2 s · 4 s — avant de rendre
//  l'erreur. Pendant ces 7 s, `sGet` n'a encore rien appris : ni miroir
//  servi, ni Lesefehler dit. Un 500 n'est pas rejoué. Un rejet du réseau
//  l'est aussi tant que rien ne dit « hors ligne » (046-7 et
//  src/data/netzTot.js traitent ce cas-là, pas le 503 répondu).
//
//  Le VRAI client de l'app (src/supabase.js, postgrest-js réel), un `fetch`
//  de banc, l'horloge de vitest. Aucun réseau. DONNÉES INVENTÉES.
// ============================================================
// MOTIF ALLUMAGE 08.12.2026 (M3) : `netz:lese_reprise_einmal_1123` (A1) est AN en prod — un GET répondu 503/520 ou
// rejeté par le réseau ne part plus que 2 fois (0 s, +1 s) et rend l'erreur après ~1 s ; ce banc pose la clé AN.
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { Buffer } from "node:buffer";

let SB; let LR;
let antwort = () => new Response("{}", { status: 200 });
const aufrufe = [];   // { ms, retry } par appel réseau sur app_state
let t0 = 0;
const jwt = ["e30", Buffer.from(JSON.stringify({ sub: "00000000-0000-4000-8000-000000001450", role: "authenticated" })).toString("base64url"), "x"].join(".");

beforeAll(async () => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "bank.staging.localhost" }, localStorage: globalThis.localStorage });
  vi.stubEnv("VITE_SUPABASE_URL_STAGING", "https://bank.supabase.co");
  vi.stubEnv("VITE_SUPABASE_KEY_STAGING", "sb_publishable_bank");
  vi.stubGlobal("fetch", (u, o) => {
    const url = String((u && u.url) || u);
    if (url.includes("/rest/v1/app_state")) {
      const h = (o && o.headers) || {}; const lies = (n) => (typeof h.get === "function" ? h.get(n) : h[n] ?? h[n.toLowerCase()]);
      aufrufe.push({ ms: Date.now() - t0, retry: lies("X-Retry-Count") ?? null });
    }
    return antwort(url);
  });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  SB = await import("../../supabase.js");
  BF = await import("../../data/backendFlag.js"); BF._readFromFuerBank({ "netz:lese_sammler_1225": "aus" });   /* 25.12 : ici on mesure la reprise seule ; la fenêtre du lecteur groupé (25 ms) a son essai dans nuit-1123-lese-reprise */   // il pose SON lecteur de la clé : on pose le nôtre après lui
  LR = await import("../../data/leseReprise.js");
}, 60000);
let BF;
afterAll(() => { BF._readFromFuerBank(null); LR._leseRepriseFuerBank(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
beforeEach(() => { LR._leseRepriseFuerBank(); LR.leseRepriseSchalterSetzen((k) => k === LR.LESE_REPRISE_SCHALTER); vi.useFakeTimers(); aufrufe.length = 0; t0 = Date.now(); });
afterEach(() => { vi.useRealTimers(); });

const lesen = () => SB.supabase.from("app_state").select("value,version,updated_at").eq("key", "state:verwaltung")
  .setHeader("Authorization", "Bearer " + jwt).maybeSingle();
/** Lance la lecture, fait avancer l'horloge, rend { fertigNach, ergebnis }. */
async function messen(bisMs) {
  let fertigNach = null; let ergebnis = null;
  const p = lesen().then((r) => { fertigNach = Date.now() - t0; ergebnis = r; });
  const zwischen = [];
  for (let ms = 0; ms < bisMs; ms += 500) { await vi.advanceTimersByTimeAsync(500); zwischen.push({ ms: ms + 500, fertig: fertigNach != null }); }
  await p;
  return { fertigNach, ergebnis, zwischen };
}

describe("n°145 · MESURE : une lecture de state:verwaltung répondue 503", () => {
  it("clé AN : part 2 fois (0 s, +1 s) et rend l'erreur après ~1 s (au lieu de 4 fois et 7 s)", async () => {
    antwort = () => new Response(JSON.stringify({ message: "bank: Lesung gefallen" }), { status: 503, headers: { "content-type": "application/json" } });
    const { fertigNach, ergebnis, zwischen } = await messen(9000);
    expect(aufrufe.map((a) => a.ms), "instants des appels réseau (ms)").toEqual([0, 1000]);
    expect(aufrufe.map((a) => a.retry), "en-tête X-Retry-Count de chaque appel").toEqual([null, "1"]);
    expect(fertigNach, "ms avant que la lecture rende la main").toBeGreaterThanOrEqual(1000); expect(fertigNach).toBeLessThanOrEqual(1010);
    expect(zwischen.find((z) => z.ms === 500).fertig, "à 0,5 s, la reprise attend encore").toBe(false);
    expect(zwischen.find((z) => z.ms === 1500).fertig, "à 1,5 s, l'appelant sait").toBe(true);
    expect(ergebnis.error, "l'erreur arrive enfin").toBeTruthy();
    expect(ergebnis.status).toBe(503);
  }, 30000);

  it("520 : même reprise unique (2 appels, ~1 s) ; 500 : UN appel, l'erreur tout de suite", async () => {
    antwort = () => new Response("{}", { status: 520, headers: { "content-type": "application/json" } });
    const a = await messen(9000);
    expect(aufrufe.length).toBe(2); expect(a.fertigNach).toBeGreaterThanOrEqual(1000); expect(a.fertigNach).toBeLessThanOrEqual(1010);
    aufrufe.length = 0; t0 = Date.now();
    antwort = () => new Response(JSON.stringify({ message: "bank" }), { status: 500, headers: { "content-type": "application/json" } });
    const b = await messen(1000);
    expect(aufrufe.length, "un 500 n'est pas rejoué").toBe(1);
    expect(b.fertigNach).toBeLessThan(500);
    expect(b.ergebnis.error).toBeTruthy();
  }, 30000);

  it("503 puis 200 : la reprise ABSORBE la panne courte (1 s d'attente, aucune erreur) — ce que le rejeu apporte", async () => {
    let n = 0;
    antwort = () => (++n === 1
      ? new Response("{}", { status: 503, headers: { "content-type": "application/json" } })
      : new Response(JSON.stringify({ value: "{}", version: 1, updated_at: "2026-11-21T00:00:00Z" }), { status: 200, headers: { "content-type": "application/json" } }));
    const { fertigNach, ergebnis } = await messen(2000);
    expect(aufrufe.length).toBe(2);
    expect(fertigNach).toBe(1000);
    expect(ergebnis.error).toBeNull();
  }, 30000);

  it("rejet du réseau, navigateur « en ligne », clé AN : 2 appels aussi, ~1 s", async () => {
    antwort = () => Promise.reject(new TypeError("Failed to fetch"));
    const { fertigNach, ergebnis } = await messen(9000);
    expect(aufrufe.length).toBe(2);
    expect(fertigNach).toBeGreaterThanOrEqual(1000); expect(fertigNach).toBeLessThanOrEqual(1010);
    expect(ergebnis.error).toBeTruthy();
  }, 30000);
});
