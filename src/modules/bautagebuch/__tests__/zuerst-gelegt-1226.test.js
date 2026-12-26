// Z3 26.12.2026 (netz:nicht_warten_1226) — das Bautagebuch liegt auf dem Gerät, BEVOR es losgeht. Erfundene Daten.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const E = { wetter: null, temperatur: null, leistung: "Gleis 4", behinderungen: [], maengel: [], fotos: [], personal: [{ name: "Anna Arndt", funktion: "SAKRA" }] };
const ORT = { weekTag: "KW46-T48", block: 0, tag: 2 };
let R, ls, wert, antwort, rufe;
const laden = async () => { vi.resetModules(); R = await import("../repository.js"); await import("../../../data/backendFlag.js"); (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => ({ "netz:nicht_warten_1226": wert })); R._bancClientSetzen({ rpc: (n, a) => { rufe.push(a.p_eintrag.leistung); return antwort(a); } }); };
beforeEach(async () => { vi.useFakeTimers(); ls = new Map(); wert = "an"; rufe = []; vi.stubGlobal("localStorage", { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) }); await laden(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });
const speichern = (leistung = "Gleis 4") => R.bautagebuchRepository.speichern({ id: "00000000-0000-4000-8000-000000000001", ...ORT, eintrag: { ...E, leistung } });
const da = (a) => Promise.resolve({ data: { id: a.p_id, ...a.p_eintrag, neue_behinderungen: [] }, error: null });

describe("Bautagebuch · zuerst auf dem Gerät", () => {
  it("das Netz schweigt : sofort gesichert, nach 2,5 s « wartet » ; die App geschlossen und wieder offen : es geht einmal raus", async () => {
    antwort = () => new Promise(() => {}); let r = null; speichern().then((x) => { r = x; }); await vi.advanceTimersByTimeAsync(10);
    expect(R.ausstehend()).toHaveLength(1); expect(r).toBe(null); await vi.advanceTimersByTimeAsync(2600); expect(r).toEqual({ gespeichert: false, wartet: true });
    await R.bautagebuchRepository.ausstehendeSenden(); expect(rufe).toHaveLength(1);     // der eigene Flug läuft noch : kein zweiter
    await laden(); antwort = da; expect(await R.bautagebuchRepository.ausstehendeSenden()).toMatchObject({ gesendet: 1, offen: 0 }); expect(rufe).toHaveLength(2);
  });
  it("eine späte Antwort räumt auf ; eine späte Absage steht bei den Absagen, mit Grund", async () => {
    let ok; antwort = () => new Promise((x) => { ok = x; }); let p = speichern(); await vi.advanceTimersByTimeAsync(2600); await p; ok(await da({ p_id: "u", p_eintrag: E })); await vi.advanceTimersByTimeAsync(1); expect(R.ausstehend()).toEqual([]);
    p = speichern("zwei"); await vi.advanceTimersByTimeAsync(2600); await p; ok({ data: null, error: { code: "42501", message: "Nicht deine Schicht" } }); await vi.advanceTimersByTimeAsync(1);
    expect(R.ausstehend()).toEqual([]); expect(R.abgelehnt()).toMatchObject([{ grund: "Nicht deine Schicht", eintrag: { leistung: "zwei" } }]);
  });
  it("eine schnelle Absage kommt zurück wie bisher, nichts bleibt liegen ; ohne Netz : es wartet, und ein neuer Versuch kommt von selbst", async () => {
    antwort = async () => ({ data: null, error: { code: "42501", message: "Nicht deine Schicht" } }); await expect(speichern()).rejects.toThrow("Nicht deine Schicht"); expect(R.ausstehend()).toEqual([]); expect(R.abgelehnt()).toEqual([]);
    antwort = async () => { throw new TypeError("Failed to fetch"); }; expect(await speichern()).toEqual({ gespeichert: false, wartet: true }); antwort = da; await vi.advanceTimersByTimeAsync(31000); expect(R.ausstehend()).toEqual([]);
  });
  it("AUS : wie bisher, nichts liegt vorab da", async () => { wert = "aus"; await laden(); antwort = () => new Promise(() => {}); speichern(); await vi.advanceTimersByTimeAsync(5000); expect(R.ausstehend()).toEqual([]); });
});
