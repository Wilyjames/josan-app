// 24.12.2026 — nach dem eigenen Schreiben liest der Schirm noch einmal, wenn die Frist gegen das eigene Echo vorbei ist.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { leseFehlerRelesenSetzen, NACH_SCHREIBEN_MS, nachSchreibenNeuLesen } from "../leseFehler.js";
import * as storage from "../storage.js";
beforeEach(() => { vi.useFakeTimers(); }); afterEach(() => { leseFehlerRelesenSetzen(null); vi.useRealTimers(); });
it("einmal sofort, einmal nach der Frist ; die zweite Lesung fällt nicht mehr in die Sperre", async () => {
  const l = []; leseFehlerRelesenSetzen((k) => { l.push(k); }); await nachSchreibenNeuLesen(["app:stammdaten"]); expect(l).toEqual([["app:stammdaten"]]);
  await vi.advanceTimersByTimeAsync(NACH_SCHREIBEN_MS); expect(l).toHaveLength(2);
  const frist = +/fensterMs=(\d+)/.exec(String(storage.kuerzlichGeschrieben))?.[1] || 1600; expect(NACH_SCHREIBEN_MS).toBeGreaterThan(frist);
});
