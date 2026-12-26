// Z3 26.12.2026 — die Zeile liegt auf dem Gerät, bevor sie losgeht (lib/warteliste.js, netz:nicht_warten_1226). Erfundene Welt, kein Netz.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { warteliste } from "../warteliste.js";
const speicher = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };
const E = { id: "r1", text: "Kratzer" }; let lager, w, senden;
const wert = (p) => { const e = { w: "offen" }; p.then((x) => { e.w = x; }, (x) => { e.w = x; }); return e; };
beforeEach(() => { vi.useFakeTimers(); schalterLeserSetzen(() => ({ "netz:nicht_warten_1226": "an" })); lager = speicher(); w = warteliste({ vor: "probe:", senden: null }); senden = vi.fn(); w._banc({ lager, uid: "u1", senden }); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); });

it("Tunnel : sofort auf dem Gerät, nach 3 s « wartet » ; danach kommt sie genau einmal an", async () => {
  let ok; senden.mockImplementationOnce(() => new Promise((r) => { ok = r; }));
  const e = wert(w.sendenOderWarten(E)); await vi.advanceTimersByTimeAsync(100); expect(lager.length).toBe(1); expect(e.w).toBe("offen");
  await vi.advanceTimersByTimeAsync(3000); expect(e.w).toEqual({ wartet: true });
  await w.nachholen(); expect(senden).toHaveBeenCalledTimes(1);            // die Sendung läuft noch : keine zweite
  ok({ id: "r1" }); await vi.advanceTimersByTimeAsync(60000); expect(lager.length).toBe(0); expect(senden).toHaveBeenCalledTimes(1);
});
it("das Netz schweigt, ohne sich abzumelden : sie geht von selbst raus, und die Tür erfährt, dass es nachgeholt ist", async () => {
  senden.mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue({ id: "r1" });
  expect(await w.sendenOderWarten(E)).toEqual({ wartet: true }); expect(lager.length).toBe(1);
  await vi.advanceTimersByTimeAsync(6000); expect(lager.length).toBe(0); expect(senden).toHaveBeenLastCalledWith(E, { nachgeholt: true });
});
it("gutes Netz und Ablehnung : wie bisher, nichts bleibt, der Bildschirm sieht kein « wartet » aufblitzen", async () => {
  const hoert = vi.fn(); w.auf(hoert); senden.mockResolvedValueOnce({ id: "r1" }); expect(await w.sendenOderWarten(E)).toEqual({ id: "r1" });
  senden.mockRejectedValueOnce(Object.assign(new Error("zu alt"), { status: 400 })); await expect(w.sendenOderWarten(E)).rejects.toThrow("zu alt");
  expect(lager.length).toBe(0); expect(hoert.mock.calls.length).toBeLessThanOrEqual(1);
});
it("AUS : wie bisher, im Tunnel liegt nichts auf dem Gerät", async () => {
  schalterLeserSetzen(() => ({})); senden.mockImplementationOnce(() => new Promise(() => {})); const e = wert(w.sendenOderWarten(E)); await vi.advanceTimersByTimeAsync(9000); expect(e.w).toBe("offen"); expect(lager.length).toBe(0);
});
