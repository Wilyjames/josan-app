// ============================================================
//  R3.3 · PERF P2 (27.10.2026) — UNE PANNE QUI DURE NE FAIT PAS TEMPÊTE.
//  Rundgang de lecture 3.2.1 (production, écritures bloquées) : 399
//  `glocke_senden` en 16 sessions — chaque relecture des sources d'une
//  sentinelle rejouait le tour échoué, sans retenue.
//   ① le premier rejeu après un échec reste immédiat (S137-3) ;
//   ② dès le 2e échec de suite : 30 s de pause, puis le double, au plus le
//     délai de rattrapage — 100 relectures pendant 30 min = une poignée de tours ;
//   ③ la demande la plus récente part SEULE à la fin de la pause (rien ne
//     s'endort) ; un succès efface la pause.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { waechterTor, WAECHTER_PAUSE_MS, WAECHTER_NACHLAUF_MS } from "../../modules/notifications/waechterTor.js";

let t;
beforeEach(() => { vi.useFakeTimers(); t = 0; });
afterEach(() => vi.useRealTimers());
const tick = async (ms) => { t += ms; await vi.advanceTimersByTimeAsync(ms); };

describe("R3.3 P2 · waechterTor sous panne durable", () => {
  it("① le premier rejeu reste immédiat", async () => {
    const tor = waechterTor({ jetztMs: () => t });
    let n = 0;
    await expect(tor.lauf("x", async () => { n++; throw new Error("netz"); })).rejects.toThrow();
    await expect(tor.lauf("x", async () => { n++; throw new Error("netz"); })).rejects.toThrow();
    expect(n).toBe(2);
    expect(tor.pauseRest()).toBe(WAECHTER_PAUSE_MS);
  });

  it("② 100 relectures en 30 min sous panne : une poignée de tours, pas cent", async () => {
    const tor = waechterTor({ jetztMs: () => t });
    let n = 0;
    const fehl = async () => { n++; throw new Error("blockiert"); };
    for (let i = 0; i < 100; i++) {
      tor.lauf("x", fehl).catch(() => {});
      await tick(18_000);              // une relecture toutes les 18 s
    }
    expect(n).toBeLessThanOrEqual(10);
    expect(n).toBeGreaterThanOrEqual(5);
    expect(tor.pauseRest()).toBeLessThanOrEqual(WAECHTER_NACHLAUF_MS);
  });

  it("③ la plus récente part seule à la fin de la pause ; un succès efface la pause", async () => {
    const tor = waechterTor({ jetztMs: () => t });
    const fehl = async () => { throw new Error("netz"); };
    await tor.lauf("a", fehl).catch(() => {});
    await tor.lauf("a", fehl).catch(() => {});
    const gelaufen = [];
    const p1 = tor.lauf("b", async () => { gelaufen.push("b"); });
    const p2 = tor.lauf("c", async () => { gelaufen.push("c"); });
    expect(await p1).toBe(false);      // remplacée
    expect(gelaufen).toEqual([]);
    await tick(WAECHTER_PAUSE_MS);
    expect(await p2).toBe(true);
    expect(gelaufen).toEqual(["c"]);
    expect(tor.pauseRest()).toBe(0);
    expect(await tor.lauf("d", async () => { gelaufen.push("d"); })).toBe(true);
  });
});
