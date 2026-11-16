// Repris du parcours 020 (P020-F5), vert depuis rev-lib 11.11. Avant : hors ligne (`navigator.onLine === false`), chaque lecture du magasin attend que le réseau
// échoue — et postgrest-js 2.110 réessaie chaque GET trois fois (1 s + 2 s + 4 s,
// node_modules/@supabase/postgrest-js/dist/index.mjs:302-310) : ~7 s par lecture. `sGetViele` tombe, puis
// relit CHAQUE clef seule, six à la fois (src/lib/storage.js:515-520) : 25 clefs ≈ 5 × 7 s. Le démarrage de
// la Disposition enchaîne ainsi ~60 lectures avant `setLoaded(true)` (src/legacy/App.jsx:1498-1636) : hors
// ligne, la PWA reste des minutes sur « JOSAN COCKPIT wird geladen » puis « Das Laden dauert zu lange ».
// À verdir par la correction dans src/lib/storage.js (`sGet` / `sGetViele` : hors ligne, le miroir de
// l'appareil tout de suite — le `catch` de `sGet` sait déjà le servir — sans attendre le réseau).
//
// PARCOURS 020 (Teamleiter, téléphone 390×844, 11.11.2026), monde de banc local, SW actif, réseau coupé,
// rechargement, garde de démarrage neutralisée : marqueurs posés dans une copie du bundle (jamais commitée) :
// listWeeks rend la main à +15 s, puis `wochenLesen` (planung.js:1300) reste pendu dans `sGetViele` →
// `sGet` ; chaque `window.storage.get` / `getViele` met ~7 s à lever « Failed to fetch ». À +85 s, toujours
// l'écran de démarrage.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k),
    key: (i) => Array.from(m.keys())[i] ?? null, get length() { return m.size; } };
}
/** Le réseau coupé tel que postgrest-js le rend : l'échec arrive après ses trois réessais (7 s). */
const nachWiederholungen = () => new Promise((_, nein) => setTimeout(() => nein(new TypeError("Failed to fetch")), 7000));

function beobachten(p) { const e = { wert: "offen" }; p.then(() => { e.wert = "gehalten"; }, () => { e.wert = "abgelehnt"; }); return e; }

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("window", { storage: { get: () => nachWiederholungen(), getViele: () => nachWiederholungen(), set: () => nachWiederholungen() },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } });
  vi.stubGlobal("localStorage", stubLocalStorage());
  vi.stubGlobal("navigator", { onLine: false });
  vi.resetModules();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });
const laden = async () => { const S = await import("../../lib/storage.js"); S.setDemo(false); return S; };

describe("PARCOURS 020 · hors ligne, une lecture ne fait pas attendre l'écran le réseau", () => {
  it("sGet d'une clef : rendu (repli/miroir) en moins d'une seconde", async () => {
    const S = await laden();
    const r = beobachten(S.sGet("state:hinweise", []));
    await vi.advanceTimersByTimeAsync(1000);
    expect(r.wert).toBe("gehalten");
  });
  it("sGetViele de la vague de démarrage (25 clefs) : rendu en moins d'une seconde", async () => {
    const S = await laden();
    const keys = Array.from({ length: 25 }, (_, i) => "state:p020-" + i);
    const r = beobachten(S.sGetViele(keys, null));
    await vi.advanceTimersByTimeAsync(1000);
    expect(r.wert).toBe("gehalten");
  });
  it("témoin : la lecture finit bien par rendre (le chemin d'aujourd'hui, après les réessais)", async () => {
    const S = await laden();
    const r = beobachten(S.sGet("state:hinweise", []));
    await vi.advanceTimersByTimeAsync(8000);
    expect(r.wert).toBe("gehalten");
  });
});
