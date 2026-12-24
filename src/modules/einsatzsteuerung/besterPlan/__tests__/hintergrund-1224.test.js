// 24.12.2026 · La recherche du meilleur plan hors du fil de l'écran : le Worker rend la valeur ; sans Worker, en panne ou muet, null (la page calcule).
import { describe, it, expect, afterEach } from "vitest";
import { imHintergrund, _workerFabrik } from "../rechnen.js";

let zurueck = null;
afterEach(() => { if (zurueck) zurueck(); zurueck = null; delete globalThis.Worker; });
const falsch = (antwort) => () => { const w = { beendet: false, postMessage(m) { w.bekam = m; setTimeout(() => antwort(w, m), 0); }, terminate() { w.beendet = true; } }; falsch.letzter = w; return w; };

describe("bester Plan · Rechnen im Hintergrund", () => {
  it("① der Worker gibt den Wert zurück und wird beendet", async () => {
    globalThis.Worker = function () {};
    zurueck = _workerFabrik(falsch((w, m) => w.onmessage({ data: { nr: m.nr, wert: { optionen: [1] } } })));
    expect(await imHintergrund({ a: 1 })).toEqual({ optionen: [1] });
    expect(falsch.letzter.bekam.EIN).toEqual({ a: 1 });
    expect(falsch.letzter.beendet).toBe(true);
  });
  it("② Fehler im Worker: null, die Seite rechnet", async () => {
    globalThis.Worker = function () {};
    zurueck = _workerFabrik(falsch((w, m) => w.onmessage({ data: { nr: m.nr, fehler: "kaputt" } })));
    expect(await imHintergrund({})).toBe(null);
  });
  it("③ kein Worker im Browser: null", async () => {
    expect(await imHintergrund({})).toBe(null);
  });
  it("④ der Worker schweigt: null nach der Frist", async () => {
    globalThis.Worker = function () {};
    zurueck = _workerFabrik(falsch(() => {}));
    expect(await imHintergrund({}, { maxMs: 20 })).toBe(null);
    expect(falsch.letzter.beendet).toBe(true);
  });
});
