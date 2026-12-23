import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { inSichtHalten } from "../inSichtHalten.js";

const welt = () => {
  const h = {}; let top = 400;
  const el = { getBoundingClientRect: () => ({ top, bottom: top + 40 }), scrollIntoView: vi.fn(() => { top = 400; }) };
  const fenster = { innerHeight: 900, setInterval: (f, t) => setInterval(f, t), clearInterval: (u) => clearInterval(u), addEventListener: (g, f) => { h[g] = f; }, removeEventListener: (g) => { delete h[g]; } };
  return { el, fenster, h, schiebe: (x) => { top = x; } };
};
describe("inSichtHalten", () => {
  beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
  it("la page pousse le champ dehors : on y revient ; champ visible : rien ne bouge", () => {
    const w = welt(); inSichtHalten(() => w.el, { fenster: w.fenster });
    vi.advanceTimersByTime(600); expect(w.el.scrollIntoView).not.toHaveBeenCalled();
    w.schiebe(1500); vi.advanceTimersByTime(200); expect(w.el.scrollIntoView).toHaveBeenCalledTimes(1);
  });
  it("la personne défile, ou 3 s passent : on ne la ramène plus", () => {
    const w = welt(); inSichtHalten(() => w.el, { fenster: w.fenster });
    w.h.wheel(); w.schiebe(1500); vi.advanceTimersByTime(1000); expect(w.el.scrollIntoView).not.toHaveBeenCalled(); expect(w.h).toEqual({});
    const z = welt(); inSichtHalten(() => z.el, { fenster: z.fenster });
    vi.advanceTimersByTime(3300); z.schiebe(1500); vi.advanceTimersByTime(1000); expect(z.el.scrollIntoView).not.toHaveBeenCalled(); expect(z.h).toEqual({});
  });
});
