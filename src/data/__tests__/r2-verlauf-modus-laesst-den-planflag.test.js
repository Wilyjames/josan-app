// 26.10.2026 · R2 — le mode du journal (P15, `modusFuer`) ne purge PAS le
// drapeau local `v2:read_from`. Le journal s'écrit au MILIEU d'une saisie du
// plan ; la purge y retirait le drapeau que planung.js honore, et la lecture
// suivante de la semaine changeait de magasin (w2-zwei-planer ②④⑥bis :
// « plan_woche_lesen: fetch failed » alors que le banc avait choisi le KV).
// La purge du 24.07 reste celle de `backendFuer` (backendFlag.test.js).
import { describe, it, expect, afterEach, vi } from "vitest";

afterEach(() => {
  delete globalThis.localStorage;
  vi.resetModules();
});

describe("R2 · modusFuer laisse le drapeau du plan", () => {
  it("un appel de modusFuer('verlauf') n'efface pas v2:read_from ; backendFuer le purge toujours", async () => {
    const m = new Map([["v2:read_from", "kv"]]);
    const entfernt = [];
    globalThis.localStorage = {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => m.set(k, v),
      removeItem: (k) => { entfernt.push(k); m.delete(k); },
    };
    vi.resetModules();
    const { modusFuer, backendFuer } = await import("../backendFlag.js");
    expect(modusFuer("verlauf")).toBe("kv");
    expect(m.get("v2:read_from")).toBe("kv");
    expect(entfernt).toEqual([]);
    backendFuer("chat");
    expect(entfernt).toContain("v2:read_from");
  });
});
