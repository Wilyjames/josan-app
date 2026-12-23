// MA-TELEFON 23.12 — « konnte nicht geladen werden » blieb nach der Rückkehr des Netzes stehen.
import { describe, it, expect, vi } from "vitest";
import { beiNetzNeuLesen } from "../LeseFehler.jsx";
describe("beiNetzNeuLesen", () => {
  it("liest nach « online » einmal neu, auch wenn das Netz flackert", () => {
    vi.useFakeTimers(); const w = new EventTarget(), lesen = vi.fn(); const ab = beiNetzNeuLesen(true, lesen, w);
    w.dispatchEvent(new Event("online")); w.dispatchEvent(new Event("online")); expect(lesen).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1600); expect(lesen).toHaveBeenCalledTimes(1);
    w.dispatchEvent(new Event("online")); ab(); vi.advanceTimersByTime(5000); expect(lesen).toHaveBeenCalledTimes(1); vi.useRealTimers();
  });
  it("ohne Hinweis kein Zuhörer", () => {
    const w = { addEventListener: vi.fn() }; expect(beiNetzNeuLesen(false, vi.fn(), w)).toBeUndefined(); expect(w.addEventListener).not.toHaveBeenCalled();
  });
});
