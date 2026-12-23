// C2-VITESSE 23.12 — perf:app_tempo_1223 : AUS = les enfants tout de suite ; AN = après les chiffres, un par tâche, au plus HOECHSTENS_MS, ou au premier geste.
// La page montée (même texte, même hauteur AUS et AN) : banc Chromium scripts/c2-vitesse/start-telefon.mjs.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { perfStartLeserSetzen } from "../../lib/imLeerlauf.js";
import { APP_TEMPO_SCHALTER, HOECHSTENS_MS, _tempoVergessen, istOffen, nachZahlen, zahlenDa } from "../../lib/appTempo1223.js";
import NachZahlen from "../../components/NachZahlen.jsx";

const an = (ja) => perfStartLeserSetzen((k) => ja && k === APP_TEMPO_SCHALTER);
beforeEach(() => { vi.useFakeTimers(); _tempoVergessen(); });
afterEach(() => { _tempoVergessen(); perfStartLeserSetzen(null); vi.unstubAllGlobals(); vi.useRealTimers(); });
const seite = () => renderToStaticMarkup(<main><b>Zahlen</b><NachZahlen><i>eins</i></NachZahlen><NachZahlen an={false}><i>immer</i></NachZahlen></main>);
const ALLES = "<main><b>Zahlen</b><i>eins</i><i>immer</i></main>";

describe("perf:app_tempo_1223", () => {
  it("AUS, ohne Leser oder mit kaputtem Leser: alles sofort, kein Knoten mehr", () => { an(false); expect(seite()).toBe(ALLES); perfStartLeserSetzen(null); expect(seite()).toBe(ALLES); perfStartLeserSetzen(() => { throw new Error("x"); }); expect(seite()).toBe(ALLES); });
  it("AN: zuerst ohne den Rest; sind die Zahlen einmal da, sofort alles", async () => { an(true); expect(seite()).toBe("<main><b>Zahlen</b><i>immer</i></main>"); zahlenDa(); await vi.advanceTimersByTimeAsync(50); expect(istOffen()).toBe(true); expect(seite()).toBe(ALLES); });
  it("ein Stück je Aufgabe; ein kaputtes hält die anderen nicht auf; abgemeldet = nicht gerufen", async () => {
    const l = []; nachZahlen(() => l.push(1)); nachZahlen(() => { throw new Error("x"); }); nachZahlen(() => l.push(3))(); nachZahlen(() => l.push(4));
    await vi.advanceTimersByTimeAsync(500); expect(l).toEqual([]);
    zahlenDa(); await vi.advanceTimersByTimeAsync(200); expect(l).toEqual([1, 4]);
    nachZahlen(() => l.push(5)); expect(l).toEqual([1, 4]); await vi.advanceTimersByTimeAsync(20); expect(l).toEqual([1, 4, 5]);
  });
  it("die Zahlen kommen nie → nach der Höchstzeit trotzdem", async () => { const l = []; nachZahlen(() => l.push(1)); await vi.advanceTimersByTimeAsync(HOECHSTENS_MS - 10); expect(l).toEqual([]); await vi.advanceTimersByTimeAsync(50); expect(l).toEqual([1]); });
  it("die erste Geste holt den Rest sofort und lauscht danach nicht mehr", async () => {
    const h = new Map(); vi.stubGlobal("window", { addEventListener: (e, f) => h.set(e, f), removeEventListener: (e) => h.delete(e) });
    const l = []; nachZahlen(() => l.push(1)); expect([...h.keys()]).toContain("scroll"); h.get("touchstart")(); await vi.advanceTimersByTimeAsync(20); expect(l).toEqual([1]); expect(h.size).toBe(0);
  });
});
