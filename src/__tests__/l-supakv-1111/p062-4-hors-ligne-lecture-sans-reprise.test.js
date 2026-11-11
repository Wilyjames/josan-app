// P062-4 (11.11.2026, A.l-supakv) — repris tel quel de a/parcours-062-1111 @f0c7479fd6 (p062-offline-lesen-ohne-wiederholung.rouge.test.js) :
// rouge sur coord/train-ecrans-5, vert sur a/l-supakv-1111 (couvert par 046-7, supabase.js#ohneReprisesHorsLigne).
// ROUGE VOULU : hors ligne, chaque lecture d'un geste attend ~7 s (le client PostgREST rejoue la requête GET 3 fois : 1 s, 2 s, 4 s) — un « ✓ Akzeptieren » de LN hors ligne reste ainsi 36 s sans un signe — à verdir par la correction dans src/supabase.js:229 / :282 / :571 / :905 (`.retry(navigator.onLine !== false)` sur les lectures app_state, ou un fetch qui répond tout de suite quand le navigateur se sait hors ligne)
// ============================================================
//  PARCOURS 062 · Geschäftsführung · Leistungsnachweise (11.11.2026).
//
//  GESTE JOUÉ AU NAVIGATEUR (build local, monde PGlite, compte chefin,
//  réseau coupé — bandeau « Kein Netz · Deine Eingaben werden gespeichert ») :
//  LN › Nach Tag › « ✓ Akzeptieren » › « Ja, akzeptieren ». Requêtes refusées,
//  relevées au banc : state:ln à +0,6 s, +1,6 s, +3,6 s, +7,7 s ; puis
//  state:monatsabschluss +7,7/+8,7/+10,7/+14,7 ; puis state:ln de nouveau
//  jusqu'à +21,7 ; state:eventlog jusqu'à +28,7 ; eventlog_stand jusqu'à
//  +35,7 s — l'écriture n'est mise en file (« [storage] hors ligne — mis en
//  attente ») qu'APRÈS chaque attente. Pendant ce temps : ni toast, ni
//  attente visible, bouton actif (« Entscheidung zurücknehmen » : idem, 23 s
//  et plus mesurées).
//
//  CAUSE : @supabase/postgrest-js 2.x rejoue d'office un GET dont le fetch
//  échoue (DEFAULT_MAX_RETRIES = 3, getRetryDelay = 1 s · 2^n) ; les lectures
//  app_state de src/supabase.js ne le coupent pas, même quand
//  `navigator.onLine === false`.
//
//  ATTENDU : le navigateur se sait hors ligne → une seule tentative, l'échec
//  rend la main tout de suite (la file hors ligne de storage.js prend le
//  relais comme aujourd'hui). En ligne, le rejeu de la bibliothèque reste.
//  Rien ne part vers le réseau : `fetch` est un double.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// La garde « sans session » (ohneSitzungWache) et celle du monde démo répondent localement sans
// jeton : on les laisse passer pour mesurer la lecture d'un compte CONNECTÉ, comme au navigateur.
vi.mock("../../lib/ohneSitzungWache.js", async (orig) => ({ ...(await orig()), ohneSitzungFetch: (holen) => (u, o) => holen()(u, o) }));
vi.mock("../../lib/demoWeltNetz.js", async (orig) => ({ ...(await orig()), demoWeltFetch: () => (u, o) => globalThis.fetch(u, o), netzGesperrt: () => false }));

let aufrufe = 0;
const echtFetch = globalThis.fetch;
let onlineDesc;

beforeEach(() => {
  aufrufe = 0;
  globalThis.fetch = vi.fn(async () => { aufrufe++; throw new TypeError("Failed to fetch"); });
  onlineDesc = Object.getOwnPropertyDescriptor(globalThis.navigator, "onLine");
  Object.defineProperty(globalThis.navigator, "onLine", { configurable: true, get: () => false });
});
afterEach(() => {
  globalThis.fetch = echtFetch;
  if (onlineDesc) Object.defineProperty(globalThis.navigator, "onLine", onlineDesc);
  else delete globalThis.navigator.onLine;
  vi.useRealTimers();
});

describe("P062 · hors ligne, une lecture ne se rejoue pas trois fois", () => {
  it("navigator.onLine = false : une seule tentative, réponse sans attendre 7 s", async () => {
    if (typeof globalThis.window === "undefined") globalThis.window = globalThis;   // supabase.js lit `window` au chargement ; pas de jsdom dans la maison
    const { supabase } = await import("../../supabase.js");
    vi.useFakeTimers();
    let fertig = false;
    const lauf = supabase.from("app_state").select("value,version,updated_at").eq("key", "state:ln")
      .maybeSingle().then(() => { fertig = true; }, () => { fertig = true; });
    await vi.advanceTimersByTimeAsync(200);
    expect(fertig, "après 200 ms, la lecture hors ligne doit avoir rendu la main").toBe(true);
    await vi.advanceTimersByTimeAsync(10000);
    await lauf;
    expect(aufrufe, "une seule tentative hors ligne").toBe(1);
  });
});
