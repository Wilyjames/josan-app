// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : hors ligne, chaque lecture du magasin est retentée 3 fois (1 s, 2 s, 4 s) par postgrest-js — « Speichern » d'une pièce reste grisé ~14 s sans retour — à verdir par la correction dans src/supabase.js (l.60, le `fetch` du client)
// ============================================================
//  PARCOURS 046 (11.11.2026) — Verwaltung · Dokumente, Speichern HORS LIGNE.
//
//  MESURÉ au navigateur (build de prod, monde de banc local, réseau coupé) :
//  clic « Speichern » → bouton grisé 14,2 s, puis « Die Verwaltungsdaten
//  konnten nicht sicher gelesen werden — es wurde nichts geändert. » (texte
//  juste). Trace `fetch` : la sonde de version de state:verwaltung part à
//  +52 ms, +1056, +3059, +7064 ; puis la lecture pleine à +7069, +8072,
//  +10076, +14080 — huit « Failed to fetch » alors que `navigator.onLine`
//  est faux depuis le début.
//
//  CAUSE : @supabase/postgrest-js 2.110 retente PAR DÉFAUT toute requête GET
//  dont le fetch rejette (DEFAULT_MAX_RETRIES = 3, 1 s · 2 s · 4 s), sauf si
//  l'erreur est un abandon (`name === "AbortError"` ou `code === "ABORT_ERR"`).
//  Le client de l'app (src/supabase.js l.60) ne dit rien du hors-ligne.
//
//  CE BANC : le VRAI client de l'app (src/supabase.js, postgrest-js réel),
//  `navigator.onLine = false`, un `fetch` qui rejette comme Chromium hors
//  ligne. Attendu : UN appel réseau par lecture, et la main rendue sans
//  attendre les reprises. Aucun réseau réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

let SB;
const aufrufe = [];
beforeAll(async () => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
  vi.stubGlobal("navigator", { onLine: false });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "bank.staging.localhost" }, localStorage: globalThis.localStorage });
  vi.stubEnv("VITE_SUPABASE_URL_STAGING", "https://bank.supabase.co");
  vi.stubEnv("VITE_SUPABASE_KEY_STAGING", "sb_publishable_bank");
  vi.stubGlobal("fetch", (u) => { aufrufe.push(String(u && u.url || u)); return Promise.reject(new TypeError("Failed to fetch")); });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  SB = await import("../../supabase.js");
}, 60000);
afterAll(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("Parcours 046 · hors ligne, une lecture du magasin échoue tout de suite", () => {
  it("navigator.onLine = false : la lecture de state:verwaltung fait UN appel et rend la main en moins d'une seconde", async () => {
    aufrufe.length = 0;
    const t0 = Date.now();
    // un jeton de session INVENTÉ (non signé) : la garde « ohne Sitzung » (lib/ohneSitzungWache.js) laisse passer, comme pour un compte connecté
    const jwt = ["e30", Buffer.from(JSON.stringify({ sub: "00000000-0000-4000-8000-0000000a0462", role: "authenticated" })).toString("base64url"), "x"].join(".");
    const { error } = await SB.supabase.from("app_state").select("value,version,updated_at").eq("key", "state:verwaltung")
      .setHeader("Authorization", "Bearer " + jwt).maybeSingle();
    const dauer = Date.now() - t0;
    expect(error, "la lecture échoue (hors ligne)").toBeTruthy();
    expect(aufrufe.filter((u) => u.includes("/rest/v1/app_state")).length, "appels réseau pour UNE lecture hors ligne").toBe(1);
    expect(dauer, "ms avant que la lecture rende la main").toBeLessThan(1000);
  }, 30000);
});
