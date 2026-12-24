// MA-1 (24.12.2026) : une réponse « nicht gelesen » se redemande seule quand le réseau revient, sans qu'on touche « Nochmal lesen ».
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { rueckkehrWache } from "../useFragen.js";

beforeEach(() => { vi.useFakeTimers(); }); afterEach(() => { vi.useRealTimers(); });
const bau = () => { const H = new Set(), w = rueckkehrWache({ hoeren: (f) => { H.add(f); return () => H.delete(f); }, fenster: null, ruhe: 700 }); return { w, H, wieder: () => [...H].forEach((f) => f()) }; };

describe("rueckkehrWache", () => {
  it("die Quelle ist wieder da : die Frage stellt sich einmal neu", () => {
    const { w, H, wieder } = bau(), f = vi.fn(); w.warten("a1", "Wo ist meine Lohnabrechnung?", f); wieder(); wieder(); expect(f).not.toHaveBeenCalled();
    vi.advanceTimersByTime(700); expect(f).toHaveBeenCalledTimes(1); expect(H.size).toBe(0); vi.advanceTimersByTime(60000); expect(f).toHaveBeenCalledTimes(1);
  });
  it("ohne Zeichen : nach 6 Sekunden, dann nach 20, dann Ruhe", () => {
    const { w } = bau(), f = vi.fn(() => w.warten("a1", "q", f)); w.warten("a1", "q", f); vi.advanceTimersByTime(6700); expect(f).toHaveBeenCalledTimes(1); vi.advanceTimersByTime(20700); expect(f).toHaveBeenCalledTimes(2); vi.advanceTimersByTime(600000); expect(f).toHaveBeenCalledTimes(2);
  });
  it("eine andere Frage kam : nichts bewegt sich mehr", () => { const { w, H, wieder } = bau(), f = vi.fn(); w.warten("a1", "q", f); expect(w.satz()).toBe("q"); w.ab(); wieder(); vi.advanceTimersByTime(60000); expect(f).not.toHaveBeenCalled(); expect(H.size).toBe(0); });
  it("höchstens viermal", () => { const { w, wieder } = bau(), f = vi.fn(() => w.warten("a1", "q", f)); w.warten("a1", "q", f); for (let i = 0; i < 9; i++) { wieder(); vi.advanceTimersByTime(700); } expect(f).toHaveBeenCalledTimes(4); });
});
