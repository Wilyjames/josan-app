// ============================================================
//  revue 11.11 · suite de F23 (l-f19) — data/repositories/planung.js:198-199.
//  `kv.listWeeks` rend `null` pour « aucun index » ET pour « lecture tombée ».
//  L'écran bâtit alors sa liste sur du vide ; à la première semaine créée,
//  `writeIndex([neu])` écrasait le répertoire entier (60 semaines → 1).
//  ROUGE avant : ② écrit `["neu"]` pendant la panne, ③ écrit `["neu"]` par-dessus
//  l'index du serveur. VERT après : refus pendant la panne ; au retour du
//  réseau, l'index relu est gardé et la semaine neuve s'y ajoute.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }) } }));

const FLAG_KEY = "v2:read_from";
const KEY = "plan:index";
let P, planungRepository, lesen, geschrieben, lokal;
beforeEach(async () => {
  lokal = {}; geschrieben = [];
  lesen = async () => null;
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "kv" : lokal[k] ?? null),
    setItem: (k, v) => { lokal[k] = String(v); },
    removeItem: (k) => { delete lokal[k]; },
  };
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", {
    storage: {
      get: (k) => (k === KEY ? lesen(k) : Promise.resolve(null)),
      set: async (k, json) => { if (k === KEY) geschrieben.push(JSON.parse(json)); return { version: geschrieben.length }; },
    },
    addEventListener() {}, removeEventListener() {}, localStorage: globalThis.localStorage,
  });
  vi.resetModules();   // chaque cas naît dans une page neuve (la mémoire de sGet d'un cas ne sert pas l'autre)
  P = await import("../repositories/planung.js"); planungRepository = P.planungRepository;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const keinNetz = async () => { throw new TypeError("Failed to fetch"); };
const server = (tags, v = 7) => async () => ({ key: KEY, value: JSON.stringify(tags), version: v });

describe("suite F23 · un index illisible n'est jamais écrasé", () => {
  it("① index absent (le serveur répond) : null, et l'écriture passe telle quelle", async () => {
    expect(await planungRepository.listWeeks()).toBeNull();
    await planungRepository.writeIndex(["neu"]);
    expect(geschrieben).toEqual([["neu"]]);
  });

  it("② lecture tombée : listWeeks rend null ET la panne se lit ; writeIndex REFUSE tant que l'index reste illisible", async () => {
    lesen = keinNetz;
    expect(await planungRepository.listWeeks()).toBeNull();
    expect(typeof P.kvPanneFuer).toBe("function");
    expect(P.kvPanneFuer(KEY), "la panne est notée").toBeTruthy();
    await expect(planungRepository.writeIndex(["neu"])).rejects.toThrow(/Wochenverzeichnis/);
    expect(geschrieben, "rien n'est écrit sur un index non lu").toEqual([]);
  });

  it("③ le réseau revient : l'index du serveur est gardé, la semaine neuve s'y ajoute", async () => {
    lesen = keinNetz;
    await planungRepository.listWeeks();
    lesen = server(["a", "b", "c"]);
    await planungRepository.writeIndex(["neu"]);
    expect(geschrieben).toEqual([["a", "b", "c", "neu"]]);
    // la panne est passée : une écriture ordinaire (retrait voulu compris) repasse telle quelle
    await planungRepository.listWeeks();
    await planungRepository.writeIndex(["a", "neu"]);
    expect(geschrieben[1]).toEqual(["a", "neu"]);
  });
});
