// 25.12.2026 — Wily trägt den Ersatz erst ein, wenn die Bestätigungen der Woche gelesen sind ; und berichtet erst, wenn die Frage des Plans beantwortet ist.
import { describe, it, expect, vi, afterEach } from "vitest";
import { zusagenLesen, zusagenWort } from "../../modules/planenSmart/planung/zusagenDa.js";
import * as frage from "../../lib/frage.js";
import { planErgebnisAbwarten, planErgebnisMelden } from "../../lib/planung/satzPost.js";

afterEach(() => { vi.useRealTimers(); });

describe("die Bestätigungen der Woche", () => {
  it("wartet, bis die Woche gelesen ist, dann « da »", async () => {
    let fertig, da; const lesen = vi.fn(() => new Promise((r) => { fertig = r; })); const p = zusagenLesen("w1", { lesen, ungelesen: () => false }).then((w) => { da = w; });
    await Promise.resolve(); expect(da).toBeUndefined(); expect(lesen).toHaveBeenCalledWith("w1"); fertig({}); await p; expect(da).toBe("da");
  });
  it("nicht lesbar oder nur ein alter Stand : « fehlt », nie « da »", async () => {
    const still = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await zusagenLesen("w1", { lesen: () => Promise.reject(new Error("netz")), ungelesen: () => false })).toBe("fehlt");
    expect(await zusagenLesen("w1", { lesen: async () => ({}), ungelesen: () => true })).toBe("fehlt"); still.mockRestore();
  });
  it("der Stand einer anderen Woche gilt nicht ; ohne Auftrag wartet niemand", () => {
    expect(zusagenWort(true, "w1", null)).toBe("laedt"); expect(zusagenWort(true, "w2", { tag: "w1", wort: "da" })).toBe("laedt"); expect(zusagenWort(true, "w1", { tag: "w1", wort: "fehlt" })).toBe("fehlt"); expect(zusagenWort(false, "w1", null)).toBe("da");
  });
});

describe("der Bericht wartet auf die Antwort", () => {
  it("frageOffen : wahr, solange die Frage steht ; das Warten auf den Plan läuft dabei nicht ab", async () => {
    vi.useFakeTimers(); let eintrag; frage._frageZuruecksetzen(); frage.frageHostSetzen((e) => { eintrag = e; });
    expect(frage.frageOffen()).toBe(false); const f = frage.frage({ text: "Bestätigte Schicht ändern?" }); expect(frage.frageOffen()).toBe(true);
    let da; planErgebnisAbwarten(1000).then((e) => { da = e; }); await vi.advanceTimersByTimeAsync(40000); expect(da).toBeUndefined();
    eintrag.aufloesen(true); expect(await f).toBe(true); await vi.advanceTimersByTimeAsync(0); expect(frage.frageOffen()).toBe(false);
    planErgebnisMelden({ getan: true, text: "x" }); await vi.advanceTimersByTimeAsync(0); expect(da).toEqual({ getan: true, text: "x" }); frage._frageZuruecksetzen();
  });
  it("ohne Frage und ohne Bericht : null nach der Frist, wie bisher", async () => { vi.useFakeTimers(); let da; planErgebnisAbwarten(1000).then((e) => { da = e; }); await vi.advanceTimersByTimeAsync(1100); expect(da).toBe(null); });
});
