// Après un geste, la ville relit aussitôt : une fois, même si plusieurs gestes sonnent, et toujours par sa dernière porte.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { stadtNeuAnlegen } from "../stadtNeu.js";
import { tagebuchNeu } from "../tagebuchNeu.js";

describe("hand · la ville relit après un geste", () => {
  beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
  it("une inscription par ville, une relecture pour des gestes rapprochés, la dernière porte", async () => {
    const app = {}, alt = vi.fn(), neu = vi.fn(async () => { throw new Error("kein Netz"); }), da = () => true;
    stadtNeuAnlegen(app, alt, { da }); stadtNeuAnlegen(app, neu, { da });
    await vi.advanceTimersByTimeAsync(1000); expect(neu).not.toHaveBeenCalled();
    tagebuchNeu(); tagebuchNeu(); await vi.advanceTimersByTimeAsync(1000);
    expect(neu).toHaveBeenCalledTimes(1); expect(alt).not.toHaveBeenCalled();
    tagebuchNeu(); await vi.advanceTimersByTimeAsync(1000); expect(neu).toHaveBeenCalledTimes(2);
  });
  it("un Vorgang ou une Aufgabe : la lecture ciblée ; avec autre chose, ou si elle ne rend rien : tout", async () => {
    const app = { pulsRelesen: vi.fn(async () => true) }, alles = vi.fn(); stadtNeuAnlegen(app, alles, { da: () => true });
    tagebuchNeu(["ablauf.weitergeben"]); await vi.advanceTimersByTimeAsync(1000);
    expect(app.pulsRelesen).toHaveBeenCalledWith([{ quelle: "app_state", schluessel: "state:ketten" }, { quelle: "app_state", schluessel: "state:koordination" }]); expect(alles).not.toHaveBeenCalled();
    tagebuchNeu(["fahrzeug.zuordnen"]); tagebuchNeu(["aufgabe.zuweisen"]); await vi.advanceTimersByTimeAsync(1000); expect(alles).toHaveBeenCalledTimes(1); expect(app.pulsRelesen).toHaveBeenCalledTimes(1);
    app.pulsRelesen = async () => false; tagebuchNeu(["aufgabe.zuweisen"]); await vi.advanceTimersByTimeAsync(1000); expect(alles).toHaveBeenCalledTimes(2);
  });
  it("la ville est partie : plus rien n'est lu", async () => {
    const f = vi.fn(); stadtNeuAnlegen({}, f, { da: () => false }); tagebuchNeu(); await vi.advanceTimersByTimeAsync(1000); expect(f).not.toHaveBeenCalled();
  });
});
