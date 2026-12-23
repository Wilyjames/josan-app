// A1, 23.12.2026 — nach « Plan senden » liest der Schirm die Woche neu ; sonst bleiben 📨 und « 3 / 15 » bis zum Neuladen stehen.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const lage = vi.hoisted(() => ({ gelesen: [], antwort: { gespeichert: true } }));
vi.mock("../../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), zustandNeuLesen: async (k) => { lage.gelesen.push(...k); return true; } }));
vi.mock("../../../data/repositories/planung.js", () => ({ planungRepository: { writeWeekZusammengefuehrt: async () => { if (lage.antwort instanceof Error) throw lage.antwort; return lage.antwort; } } }));
const { kopieInWocheSchreiben } = await import("../planSenden.js");
beforeEach(() => { lage.gelesen = []; vi.useFakeTimers(); });
afterEach(() => vi.useRealTimers());
const senden = async (antwort) => { lage.antwort = antwort; await kopieInWocheSchreiben("21.12-27.12.26", ["Testa Eins"], "2026-12-23T18:00:00Z").catch(() => {}); };
describe("nach dem Senden", () => {
  it("nach dem Echo-Fenster (1600 ms) wird genau diese Woche neu gelesen", async () => {
    await senden({ gespeichert: true });
    await vi.advanceTimersByTimeAsync(1600); expect(lage.gelesen).toEqual([]);
    await vi.advanceTimersByTimeAsync(400); expect(lage.gelesen).toEqual(["plan:week:21.12-27.12.26"]);
  });
  it("nichts geschrieben oder abgelehnt : nichts neu gelesen", async () => {
    for (const a of [{ gespeichert: false }, new Error("nein")]) { await senden(a); await vi.advanceTimersByTimeAsync(3000); }
    expect(lage.gelesen).toEqual([]);
  });
});
