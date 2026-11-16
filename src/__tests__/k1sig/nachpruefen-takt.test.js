// ============================================================
//  K1-BAU-SIGNATUR · DELTA R60 (#43 6550128702) — DER TAKT DER NACHPRÜFUNG.
//  N2 : solange `state:dokumente` in der Warteschlange hängt, liest das Gerät
//       NICHT (kein falsches « nicht übernommen » vor dem Nachsenden) ; danach
//       genau eine Lesung, dann steht der Takt.
//  N1 : scheitert die Lesung, verdoppelt sich der Abstand (5 s → … ≤ 5 min),
//       statt alle 5 s ohne Grenze ; eine gelungene Lesung beendet den Takt.
//  storage.js ist durch Stellvertreter ersetzt, die Zeit ist falsch (fake timers).
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import process from "node:process";

const Q = { liste: [] };
vi.mock("../../lib/storage.js", () => ({
  aufRejeu: () => () => {}, aufSchreiben: () => () => {},
  ausstehendeSchreibungen: () => Q.liste, kontoAktuell: () => "konto-1",
}));
const U = { zone: "sakra", name: "Dora Muster", zeit: "2026-10-31T22:00:00.000Z", ereignisId: "ev-1" };
const PERSON = { name: "Dora Muster", maId: "alt-dora", drole: "mitarbeiter" };
let lesungen, antwort;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-10-31T22:00:00Z") });
  vi.resetModules();
  const m = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
  lesungen = [];
  antwort = () => Promise.reject(new TypeError("Failed to fetch"));
  vi.stubGlobal("window", { addEventListener() {}, storage: { get: () => { lesungen.push(Date.now()); return antwort(); } } });
  Q.liste = [];
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it("N2 : Warteschlange hängt → 0 Lesungen, keine rote Liste ; danach genau 1 Lesung, dann Ruhe", async () => {
  const NP = await import("../../lib/dokument/unterschriftNachpruefen.js");
  Q.liste = [{ key: "konto-1:state:dokumente" }];
  antwort = () => Promise.resolve({ value: JSON.stringify([{ id: "lnw-1", unterschriften: [] }]), version: 3 });
  expect(NP.nachpruefenVormerken({ id: "lnw-1", u: U, person: PERSON })).toBe(true);
  await vi.advanceTimersByTimeAsync(60000);
  expect({ lesungen: lesungen.length, rot: NP.nichtUebernommeneNachgesendet().length, gemerkt: NP.gemerkteNachpruefungen().length })
    .toEqual({ lesungen: 0, rot: 0, gemerkt: 1 });
  Q.liste = [];
  await vi.advanceTimersByTimeAsync(5000);
  expect(lesungen.length).toBe(1);
  expect(NP.nichtUebernommeneNachgesendet().map((x) => x.id)).toEqual(["lnw-1"]);
  await vi.advanceTimersByTimeAsync(10 * 60000);
  expect(lesungen.length, "der Takt steht").toBe(1);
});

it("N1 : Lesefehler → Abstand verdoppelt bis höchstens 5 min ; gelungene Lesung beendet den Takt", async () => {
  const NP = await import("../../lib/dokument/unterschriftNachpruefen.js");
  NP.nachpruefenVormerken({ id: "lnw-1", u: U, person: PERSON });
  const t0 = Date.now();
  await vi.advanceTimersByTimeAsync(60000);
  const in60 = lesungen.length;
  await vi.advanceTimersByTimeAsync(29 * 60000);
  const abstaende = lesungen.map((t, i) => (i ? t - lesungen[i - 1] : t - t0));
  process.stderr.write(`[K1SIG-TAKT] in60s=${in60} in30min=${lesungen.length} abstaende=${JSON.stringify(abstaende.map((x) => x / 1000))}\n`);
  expect(in60, "nicht alle 5 s").toBeLessThanOrEqual(4);
  expect(Math.max(...abstaende)).toBe(NP.NACHPRUEF_TAKT_MAX_MS);
  expect(lesungen.length).toBeLessThanOrEqual(12);
  expect(NP.nichtUebernommeneNachgesendet(), "ein Lesefehler entscheidet nichts").toEqual([]);
  expect(NP.gemerkteNachpruefungen().length).toBe(1);
  antwort = () => Promise.resolve({ value: JSON.stringify([{ id: "lnw-1", unterschriften: [U] }]), version: 4 });
  const vor = lesungen.length;
  await vi.advanceTimersByTimeAsync(NP.NACHPRUEF_TAKT_MAX_MS);
  expect(lesungen.length).toBe(vor + 1);
  expect({ gemerkt: NP.gemerkteNachpruefungen().length, rot: NP.nichtUebernommeneNachgesendet().length }).toEqual({ gemerkt: 0, rot: 0 });
  await vi.advanceTimersByTimeAsync(30 * 60000);
  expect(lesungen.length, "nach dem Erfolg steht der Takt").toBe(vor + 1);
});

it("N3 : keine Antwort (null) ist kein « leer » — nichts wird als nicht übernommen gemeldet", async () => {
  const NP = await import("../../lib/dokument/unterschriftNachpruefen.js");
  NP.nachpruefenVormerken({ id: "lnw-1", u: U, person: PERSON });
  const r = await NP.nachgesendetPruefen("state:dokumente", { holen: async () => null });
  expect(r.lesefehler).toBe(true);
  expect(NP.nichtUebernommeneNachgesendet()).toEqual([]);
  expect(NP.gemerkteNachpruefungen().length).toBe(1);
});
