// 22.12.2026 (AU-8.8) : une lecture refusée ne recharge pas l'app ; un fichier manquant, si. Clé fix:neuladen_nur_fehlende_datei_1222.
import { describe, it, expect, afterEach, vi } from "vitest";
import { installiereChunkNeuladung, istLesefehler, SCHALTER_NUR_DATEI } from "../neuladung.js";
import { schalterLeserSetzen } from "../schalterKarte.js";

const fenster = () => { const h = {}, m = new Map(); return { h, location: { reload: vi.fn() }, navigator: { onLine: true }, setTimeout: (f) => f(), sessionStorage: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, addEventListener: (n, f) => { h[n] = f; } }; };
const melden = (payload) => { const f = fenster(), e = { payload, preventDefault: vi.fn() }; installiereChunkNeuladung({ fenster: f, laeuftEingabe: () => false }); f.h["vite:preloadError"](e); return { neu: f.location.reload.mock.calls.length, verhindert: e.preventDefault.mock.calls.length }; };
const refus = () => Object.assign(new Error("Nicht freigegeben."), { code: "FREIGABE" });
afterEach(() => schalterLeserSetzen(null));

describe("nur eine fehlende Datei lädt neu", () => {
  it("AN : eine abgelehnte oder gefallene Lesung lädt nicht neu und bleibt beim Leser", () => {
    schalterLeserSetzen(() => ({ [SCHALTER_NUR_DATEI]: "an" }));
    for (const p of [refus(), new Error("Nicht freigegeben."), { code: "42501", message: "permission denied" }]) expect(melden(p)).toEqual({ neu: 0, verhindert: 0 });
  });
  it("AN : jede Form einer fehlenden Datei lädt neu wie bisher", () => {
    schalterLeserSetzen(() => ({ [SCHALTER_NUR_DATEI]: "an" }));
    for (const p of [new TypeError("Failed to fetch dynamically imported module: x.js"), new TypeError("Importing a module script failed."), new Error("Unable to preload CSS for /assets/x.css"), new SyntaxError("Unexpected token '<'"), undefined]) expect(melden(p).neu).toBe(1);
  });
  it("AUS : wie gestern, auch die abgelehnte Lesung lädt neu", () => { schalterLeserSetzen(() => ({})); expect(melden(refus()).neu).toBe(1); });
  it("istLesefehler", () => { expect(istLesefehler(refus())).toBe(true); expect(istLesefehler(new TypeError("x"))).toBe(false); expect(istLesefehler(null)).toBe(false); });
});
