// ============================================================
//  PR-dispo-l-01 (M2.p-dispo-l) — planung.js : `plan:praesenz:<tag>` lue DEUX
//  fois par battement (praesenzSetzen/praesenzVerlassen puis praesenzLesen,
//  appelés à la suite par l'écran), toutes les 30 s. Wortlaut l. 8328.
//  ROUGE avant : 2 lectures. VERT après : 1 lecture (la carte que le battement
//  vient de lire, ou d'écrire, sert à praesenzLesen) ; une lecture seule, plus
//  tard, repart au serveur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const TAG = "07.09-13.09.26";
const KEY = "plan:praesenz:" + TAG;
let ls, lager, gets;
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
async function seite() {
  vi.resetModules();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", ls);
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  window.storage = {
    kontoId() { return "u-banc"; },
    async get(k) { if (k === KEY) gets++; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v) { lager.set(k, v); return { version: 2 }; },
    subscribe() { return () => {}; },
  };
  return import("../../data/repositories/planung.js");
}
beforeEach(() => {
  ls = stubLocalStorage(); ls.setItem("v2:read_from", "kv"); lager = new Map(); gets = 0;
  lager.set(KEY, JSON.stringify({ fremd: { name: "Kollege", kasten: "BS-1", seit: new Date().toISOString(), bis: Date.now() + 60000 } }));
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("PR-dispo-l-01 · une lecture de la présence par battement", () => {
  it("① battement sans Kasten (praesenzSetzen(tag, '') puis praesenzLesen) : 1 lecture, la présence du collègue est vue", async () => {
    const P = await seite();
    gets = 0;
    await P.planungRepository.praesenzSetzen(TAG, "");
    const liste = await P.planungRepository.praesenzLesen(TAG);
    expect(liste.map((e) => e.kasten)).toEqual(["BS-1"]);
    expect(gets).toBe(1);
  });
  it("② une lecture seule, sans battement juste avant, va au serveur", async () => {
    const P = await seite();
    gets = 0;
    await P.planungRepository.praesenzLesen(TAG);
    await P.planungRepository.praesenzLesen(TAG);
    expect(gets, "chaque lecture seule repart au serveur").toBe(2);
  });
});
