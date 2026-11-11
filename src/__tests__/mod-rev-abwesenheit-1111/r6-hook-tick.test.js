// REVUE 1111 · D4 — le crochet lui-même : une minuterie par montage, nettoyée au
// démontage, qui ne pose un nouvel état qu'au changement de jour.
import { describe, it, expect, vi, afterEach } from "vitest";
const R = vi.hoisted(() => ({ setter: null, cleanup: null, staat: undefined }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useState: (init) => { R.staat = typeof init === "function" ? init() : init; R.setter = vi.fn((f) => { R.staat = typeof f === "function" ? f(R.staat) : f; }); return [R.staat, R.setter]; },
  useEffect: (fn) => { R.cleanup = fn(); } }));
import { useBerlinTag } from "../../modules/abwesenheit/useBerlinTag.js";

afterEach(() => { vi.useRealTimers(); });

describe("D4 · useBerlinTag", () => {
  it("rend le jour de Berlin, passe au suivant à minuit, s'arrête au démontage", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-11T22:58:30Z"));   // 23:58:30 Berlin
    expect(useBerlinTag()).toBe("2026-11-11");
    vi.advanceTimersByTime(60000);
    expect(R.staat).toBe("2026-11-11");                       // 23:59:30 : même jour, même valeur
    vi.advanceTimersByTime(60000);
    expect(R.staat).toBe("2026-11-12");                       // 00:00:30 : nouveau jour
    const n = R.setter.mock.calls.length;
    R.cleanup();
    vi.advanceTimersByTime(600000);
    expect(R.setter.mock.calls.length, "plus aucun tick après le démontage").toBe(n);
  });
});
