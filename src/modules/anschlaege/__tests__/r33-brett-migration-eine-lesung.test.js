// ============================================================
//  R3.3 · PERF P1 (27.10.2026) — LA BASCULE DU VIEUX BRETT LIT EN UNE FOIS.
//  `migriereVomLegacy` part avec les semaines (App.jsx, bootVorab.mig) et est
//  attendue avant le premier rendu : ses quatre `sGet` en série étaient quatre
//  allers-retours sur le chemin critique (banc scripts/r33/boot-bank, RTT
//  450 ms : state:brett → brettack → anschlaege → anschlag_lesungen,
//  2,85 s → 5,11 s).
//   ① une seule lecture groupée des quatre clés, aucune lecture une par une ;
//   ② même résultat qu'avant : rien à migrer → rien d'écrit ; un vieux
//     Anschlag → il migre, ses lectures avec, une fois (rejouer = 0).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => null }));

let tisch, zaehler, alterWindow;
function speicher() {
  return {
    VIELE_MAX: 60,
    async get(k) { zaehler.get.push(k); const r = tisch.get(k); return r ? { ...r, da: true } : null; },
    async getViele(keys) { zaehler.viele.push(keys); const o = {}; for (const k of keys) if (tisch.has(k)) o[k] = { ...tisch.get(k), da: true }; return o; },
    async set(k, value) { zaehler.set.push(k); const r = tisch.get(k); const v = ((r && r.version) || 0) + 1; tisch.set(k, { value, version: v }); return { version: v }; },
    subscribe() { return () => {}; },
  };
}

const { setDemo } = await import("../../../lib/storage.js"); const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { anschlaegeRepository, ANSCHLAEGE_KEY } = await import("../repository.js");

beforeEach(() => {
  tisch = new Map(); zaehler = { get: [], viele: [], set: [] };
  alterWindow = globalThis.window;
  globalThis.window = { storage: speicher(), addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  setDemo(false); _readFromFuerBank({});   // 23.12 · C4-ABNAHME-3 : la carte est LUE (vide) — jamais lue, aucun automate n'écrit (c4-abnahme3-1223)
  setVerlaufAkteur({ name: "Test master", drole: "master" });
});
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; });

const BRETT = ["state:brett", "state:brettack", ANSCHLAEGE_KEY, "state:anschlag_lesungen"];

describe("R3.3 P1 · migriereVomLegacy en une lecture", () => {
  it("① + ② rien à migrer : une lecture groupée, rien d'écrit", async () => {
    tisch.set(ANSCHLAEGE_KEY, { value: JSON.stringify({ items: [] }), version: 3 });
    const r = await anschlaegeRepository.migriereVomLegacy();
    expect(r).toEqual({ migriert: 0 });
    expect(zaehler.viele).toEqual([BRETT]);
    expect(zaehler.get.filter((k) => BRETT.includes(k)), "aucune lecture une par une").toEqual([]);
    expect(zaehler.set).toEqual([]);
  });

  it("② un vieux Anschlag migre une fois, comme avant", async () => {
    tisch.set("state:brett", { value: JSON.stringify([{ id: "b1", titel: "Alte Info", text: "Bitte lesen", datum: "2026-09-01", von: "Büro" }]), version: 1 });
    tisch.set("state:brettack", { value: JSON.stringify({ b1: { "ma-1": "2026-09-02T08:00:00Z" } }), version: 1 });
    const r = await anschlaegeRepository.migriereVomLegacy();
    expect(r.migriert).toBe(1);
    expect(zaehler.viele[0]).toEqual(BRETT);
    expect(zaehler.get.filter((k) => k === "state:brett" || k === "state:brettack"), "le vieux Brett n'est lu qu'une fois").toEqual([]);
    const items = JSON.parse(tisch.get(ANSCHLAEGE_KEY).value).items;
    expect(items).toHaveLength(1);
    zaehler.set = [];
    expect((await anschlaegeRepository.migriereVomLegacy()).migriert, "rejouer ne double rien").toBe(0);
    expect(zaehler.set.filter((k) => k === ANSCHLAEGE_KEY)).toEqual([]);
  });
});
