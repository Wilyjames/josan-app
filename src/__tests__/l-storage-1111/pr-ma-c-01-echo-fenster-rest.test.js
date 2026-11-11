// PR-ma-c-01 (part storage.js) — la fenêtre anti-écho dit ce qu'il en reste, pour que le planificateur
// temps réel (echtzeitAbgleich.js, A.l-revue-a) REPORTE la relecture au lieu de jeter le signal d'un autre.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
let echtesFenster;
beforeEach(() => { echtesFenster = globalThis.window; globalThis.window = { storage: { async get() { return null; }, async set() { return { version: 1 }; } } }; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(1_000_000); });
afterEach(() => { vi.useRealTimers(); globalThis.window = echtesFenster; });
describe("PR-ma-c-01 — echoFensterRest", () => {
  it("rend le reste de la fenêtre après une écriture locale, 0 ensuite ; kuerzlichGeschrieben suit", async () => {
    const m = await import("../../lib/storage.js?mac01=" + Math.random()); m.setDemo(false);
    expect(m.echoFensterRest("state:msgs")).toBe(0);
    await m.sSet("state:msgs", [{ t: "a" }]);
    vi.setSystemTime(1_000_400);
    expect([m.echoFensterRest("state:msgs"), m.kuerzlichGeschrieben("state:msgs")]).toEqual([1200, true]);
    vi.setSystemTime(1_001_600);
    expect([m.echoFensterRest("state:msgs"), m.kuerzlichGeschrieben("state:msgs")]).toEqual([0, false]);
  });
});
