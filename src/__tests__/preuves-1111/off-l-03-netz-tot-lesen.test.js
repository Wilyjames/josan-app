// PR-off-l-03 suite (12.11.2026, M2.fautes-app) — BANC DU PATCH docs/PATCHS-fautes-app-1112/off-l-03-netz-tot-lesen.patch.
// Mesuré au navigateur (M2.chef-preuves, 09:02Z, EIN) : la porte entre par la mémoire, puis « wird geladen » →
// « Das Laden dauert zu lange ». Réseau mort, navigator.onLine VRAI : chaque lecture est rejouée 3 fois (1 s + 2 s + 4 s).
// Attendu sous EIN (start_wache_netz_tot) : la lecture qui tombe ne se rejoue pas, la suivante sert le miroir tout de suite.
// Attendu sous AUS : rien ne change (les reprises restent). Aucun réseau : `fetch` est un double.
// MOTIF ALLUMAGE 08.12.2026 (M3) : `netz:lese_reprise_einmal_1123` (A1) est AN en prod — sous AUS de start_wache_netz_tot,
// une lecture au réseau mort ne part plus que 2 fois (0 s, +1 s) au lieu de 4 ; ce banc pose A1 AN.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../lib/ohneSitzungWache.js", async (orig) => ({ ...(await orig()), ohneSitzungFetch: (holen) => (u, o) => holen()(u, o) }));
vi.mock("../../lib/demoWeltNetz.js", async (orig) => ({ ...(await orig()), demoWeltFetch: () => (u, o) => globalThis.fetch(u, o), netzGesperrt: () => false }));

let aufrufe = 0;
const echtFetch = globalThis.fetch;
let onlineDesc;
beforeEach(() => {
  aufrufe = 0;
  globalThis.fetch = vi.fn(async () => { aufrufe++; throw new TypeError("Failed to fetch"); });
  onlineDesc = Object.getOwnPropertyDescriptor(globalThis.navigator, "onLine");
  Object.defineProperty(globalThis.navigator, "onLine", { configurable: true, get: () => true });   // le cas mesuré : onLine ment
});
afterEach(() => {
  globalThis.fetch = echtFetch;
  if (onlineDesc) Object.defineProperty(globalThis.navigator, "onLine", onlineDesc); else delete globalThis.navigator.onLine;
  vi.useRealTimers();
});

async function lesen(supabase) {
  let fertig = false;
  const lauf = supabase.from("app_state").select("value,version,updated_at").eq("key", "state:ln")
    .maybeSingle().then(() => { fertig = true; }, () => { fertig = true; });
  return { lauf, ist: () => fertig };
}

describe("off-l-03 · réseau mort, onLine vrai : le démarrage ne rejoue pas chaque lecture", () => {
  it("EIN : la lecture qui tombe rend la main sans attendre 7 s, une seule tentative", async () => {
    if (typeof globalThis.window === "undefined") globalThis.window = globalThis;
    const { supabase } = await import("../../supabase.js");
    const N = await import("../../data/netzTot.js"); N._netzTotFuerBank(); N.netzTotSchalterSetzen(() => true);
    vi.useFakeTimers();
    const l = await lesen(supabase);
    await vi.advanceTimersByTimeAsync(200);
    expect(l.ist(), "après 200 ms, la lecture doit avoir rendu la main").toBe(true);
    await vi.advanceTimersByTimeAsync(10000); await l.lauf;
    expect(aufrufe, "une seule tentative, réseau mort").toBe(1);
    expect(N.ohneNetz(), "la suivante se sait sans réseau").toBe(true);
  });
  it("EIN : une réponse du serveur efface le savoir", async () => {
    if (typeof globalThis.window === "undefined") globalThis.window = globalThis;
    const { supabase } = await import("../../supabase.js");
    const N = await import("../../data/netzTot.js"); N._netzTotFuerBank(); N.netzTotSchalterSetzen(() => true);
    N.netzTotMelden();
    globalThis.fetch = vi.fn(async () => { aufrufe++; return new Response("[]", { status: 200, headers: { "content-type": "application/json" } }); });
    await supabase.from("app_state").select("value").eq("key", "state:ln");
    expect(N.ohneNetz()).toBe(false);
  });
  it("AUS (start_wache_netz_tot), A1 AN : postgrest rejoue une seule fois (2 tentatives)", async () => {
    if (typeof globalThis.window === "undefined") globalThis.window = globalThis;
    const { supabase } = await import("../../supabase.js");
    await import("../../data/backendFlag.js");
    const LR = await import("../../data/leseReprise.js"); LR._leseRepriseFuerBank(); LR.leseRepriseSchalterSetzen((k) => k === LR.LESE_REPRISE_SCHALTER);
    const N = await import("../../data/netzTot.js"); N._netzTotFuerBank();
    vi.useFakeTimers();
    const l = await lesen(supabase);
    await vi.advanceTimersByTimeAsync(200);
    expect(l.ist(), "AUS : la lecture attend ses reprises").toBe(false);
    await vi.advanceTimersByTimeAsync(10000); await l.lauf;
    expect(aufrufe).toBe(2);
    LR._leseRepriseFuerBank();
  });
  it("storage.js : EIN et réseau mort, la lecture d'une clef sert le miroir sans requête", async () => {
    const src = (await import("node:fs")).readFileSync(new URL("../../lib/storage.js", import.meta.url), "utf8");
    const m = src.match(/const ohneNetzJetzt=\(\)=>([^;]*);/);
    expect(m, "ohneNetzJetzt présent").toBeTruthy();
    expect(m[1], "ohneNetzJetzt lit aussi le réseau mort").toMatch(/netzTotJetzt\(\)/);
    expect(src).toMatch(/import \{ netzTotJetzt \} from "\.\.\/data\/netzTot\.js";/);
  });
});
