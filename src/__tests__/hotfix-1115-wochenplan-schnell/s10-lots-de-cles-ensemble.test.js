// ============================================================
//  HOTFIX 15.11 · LENTEUR — LA CHAÎNE DU JOURNAL DE PROD (12:24Z, téléphone).
//
//  MESURÉ au journal d'API : après le démarrage, 16 `kv_zeilen_lesen` EN SÉRIE,
//  chacun avec ≈ 60 clés (corps ≈ 2,5 Ko) et ≈ 300 ms de serveur : ≈ 6,5 s.
//  Ce sont les fils de chat des Abteilungen (un candidat par service et par
//  nom, ≈ 960 clés dont une vingtaine existent), lus par `sGetViele`, qui
//  découpe par 60 et attendait chaque lot avant de lancer le suivant.
//
//  LA RÈGLE : les lots partent GRUPPEN_PARALLEL (6) à la fois ; chaque clé
//  est demandée UNE fois ; les valeurs rendues sont les mêmes ; un lot tombé
//  repart seul en file (EINZELN_PARALLEL) sans emporter les autres.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const alterWindow = globalThis.window;
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.resetModules(); });

const N = 600;   // 10 lots de 60
const KEYS = Array.from({ length: N }, (_, i) => `chat:konv:a_muster_${String(i).padStart(3, "0")}`);
const DA = new Map(KEYS.filter((_, i) => i % 50 === 7).map((k) => [k, JSON.stringify({ messages: [{ id: "m-" + k }] })]));

function welt({ kaputt = () => false } = {}) {
  const z = { jetzt: 0, spitze: 0, lose: [], einzeln: [], einzelnSpitze: 0, einzelnJetzt: 0 };
  globalThis.window = { storage: {
    VIELE_MAX: 60,
    async get(k) { z.einzeln.push(k); z.einzelnJetzt++; z.einzelnSpitze = Math.max(z.einzelnSpitze, z.einzelnJetzt); await new Promise((r) => setTimeout(r, 1)); z.einzelnJetzt--; const v = DA.get(k); return v ? { value: v, version: 1, da: true } : null; },
    async getViele(keys) {
      z.lose.push([...keys]); z.jetzt++; z.spitze = Math.max(z.spitze, z.jetzt);
      await new Promise((r) => setTimeout(r, 5)); z.jetzt--;
      if (kaputt(keys)) throw Object.assign(new Error("Lesen hat nicht geantwortet"), { status: 408 });
      const aus = {}; for (const k of keys) { const v = DA.get(k); if (v) aus[k] = { value: v, version: 1, da: true }; } return aus;
    },
    async set() { return { version: 2 }; },
  }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  return z;
}

describe("hotfix 15.11 · lenteur : les lots de clés de sGetViele partent ensemble", () => {
  it("① 600 clés = 10 lots : plusieurs en vol à la fois, jamais plus de GRUPPEN_PARALLEL", async () => {
    const z = welt(); vi.resetModules();
    const storage = await import("../../lib/storage.js"); storage.setDemo(false);
    await storage.sGetViele(KEYS, null);
    expect(z.lose).toHaveLength(10);
    expect(storage.GRUPPEN_PARALLEL).toBe(6);
    expect(z.spitze, "lots en vol à la fois").toBe(storage.GRUPPEN_PARALLEL);
  });

  it("② chaque clé est demandée une seule fois, par lots de 60 au plus", async () => {
    const z = welt(); vi.resetModules();
    const storage = await import("../../lib/storage.js"); storage.setDemo(false);
    await storage.sGetViele(KEYS, null);
    const alle = z.lose.flat();
    expect(alle).toHaveLength(N);
    expect(new Set(alle).size).toBe(N);
    expect(Math.max(...z.lose.map((l) => l.length))).toBe(60);
    expect(z.einzeln, "aucune lecture clé par clé quand les lots répondent").toEqual([]);
  });

  it("③ mêmes valeurs qu'avant : les fils qui existent reviennent, les autres rendent le repli", async () => {
    welt(); vi.resetModules();
    const storage = await import("../../lib/storage.js"); storage.setDemo(false);
    const aus = await storage.sGetViele(KEYS, null);
    expect(Object.keys(aus)).toHaveLength(N);
    for (const k of KEYS) {
      if (DA.has(k)) expect(aus[k].messages[0].id, k).toBe("m-" + k);
      else expect(aus[k], k).toBe(null);
    }
  });

  it("④ un lot tombé repart seul, en file de EINZELN_PARALLEL ; les neuf autres ne sont pas relus", async () => {
    const z = welt({ kaputt: (keys) => keys.includes(KEYS[125]) }); vi.resetModules();
    const storage = await import("../../lib/storage.js"); storage.setDemo(false);
    const aus = await storage.sGetViele(KEYS, null);
    expect(z.lose).toHaveLength(10);
    expect(z.einzeln.slice().sort()).toEqual(KEYS.slice(120, 180));
    expect(z.einzelnSpitze).toBeLessThanOrEqual(storage.EINZELN_PARALLEL);
    for (const k of KEYS) { if (DA.has(k)) expect(aus[k].messages[0].id, k).toBe("m-" + k); else expect(aus[k], k).toBe(null); }
  });

  it("⑤ un seul lot (≤ 60 clés) : une seule requête, comme avant", async () => {
    const z = welt(); vi.resetModules();
    const storage = await import("../../lib/storage.js"); storage.setDemo(false);
    await storage.sGetViele(KEYS.slice(0, 42), null);
    expect(z.lose).toHaveLength(1);
    expect(z.spitze).toBe(1);
  });
});
