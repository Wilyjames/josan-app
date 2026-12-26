// Z3 26.12 (netz:nicht_warten_1226) — « Nicht durchgeführt » im Tunnel : Note, Krankmeldung und Fahrer liegen auf dem Gerät und kommen genau einmal an. Erfundene Daten.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const DF = "state:durchfuehrung", NOTE = "state:notation", VOR = "josan:durchfuehrung:folgen:warten:";
const lagerNeu = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
const tisch = new Map(); let stumm = false, noteHaengt = false, karte;
const speicher = {
  get: (k) => (stumm ? new Promise(() => {}) : Promise.resolve(tisch.has(k) ? { ...tisch.get(k) } : { value: null, version: null })),
  set: (k, value, erw) => { if (noteHaengt && k === NOTE) return Promise.reject(new TypeError("Failed to fetch")); if (stumm) return new Promise(() => {}); const da = tisch.get(k), soll = erw && typeof erw === "object" ? erw.v : erw; if (da && soll != null && soll !== da.version) return Promise.reject(Object.assign(new Error("Kollision"), { kollision: true })); const v = ((da || {}).version || 0) + 1; tisch.set(k, { value, version: v }); return Promise.resolve({ version: v }); },
};
const lies = (k) => JSON.parse((tisch.get(k) || { value: "null" }).value), noten = () => ((lies(NOTE) || {}).bewertungEreignisse || []);
const ARGS = { tag: "21.12-27.12.26", name: "Probe Paul", maId: "ma-1", schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", notiz: "", akteur: "Leitung Probe", rolle: "einsatzleiter", baustelle: "Musterbau", schichtDatum: "2026-12-23" };
/** Eine frisch geöffnete App : eigene Module, dasselbe Gerät. */
async function app() {
  vi.resetModules();
  const S = await import("../../../lib/storage.js"); (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const { durchfuehrungRepository: R } = await import("../repository.js"); const F = await import("../folgenWarten1226.js");
  await import("../../abwesenheit/ausDurchfuehrung.js"); await import("../../abwesenheit/krankDfSchalter.js");
  F.folgenWarten._banc({ uid: "konto-A", lager: globalThis.localStorage }); return { S, R, F };
}
const echt = globalThis.setTimeout, atmen = () => new Promise((r) => echt(r, 5));   // ein nachgeladenes Modul kommt von der echten Platte, nicht mit der falschen Uhr
const zeit = async (ms) => { for (let i = 0; i < 10; i++) { await vi.advanceTimersByTimeAsync(ms / 10); await atmen(); } }, liegt = () => JSON.parse(globalThis.localStorage.getItem(VOR + "konto-A") || "[]");
beforeEach(() => { vi.useFakeTimers({ now: new Date("2026-12-23T12:00:00Z") }); tisch.clear(); stumm = noteHaengt = false; karte = { "netz:nicht_warten_1226": "an" }; const l = lagerNeu(); vi.stubGlobal("localStorage", l);
  vi.stubGlobal("window", { storage: speicher, localStorage: l, addEventListener() {}, removeEventListener() {}, dispatchEvent() {} }); tisch.set(DF, { value: "{}", version: 1 }); tisch.set(NOTE, { value: JSON.stringify({ bewertungEreignisse: [{ id: "alt", mitarbeiterId: "ma-9", delta: 1 }] }), version: 1 }); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
const fertig = async (p, ms = 150000) => { let r, f; p.then((x) => { r = x; }, (e) => { f = e; }); p = p.then(() => { r = r || true; }, () => {}); for (let i = 0; i < 60 && !r && !f; i++) await zeit(ms / 60); await zeit(4000); if (f) throw f; return r; };

describe("die Folgen eines « Nicht durchgeführt »", () => {
  it("gutes Netz : eine Note wie bisher, nichts bleibt liegen", async () => {
    const { R } = await app(); await fertig(R.setzen(ARGS));
    expect(lies(DF)["21.12-27.12.26_probe paul"].schichten["b0:t0:p0"].st).toBe("nicht_durchgefuehrt"); expect(noten().map((x) => x.id === "alt" || x.delta)).toEqual([true, -5]); expect(liegt()).toEqual([]);
  });
  it("Tunnel, die Notenliste war nie auf dem Gerät, App weg : beim nächsten Öffnen kommt die Note genau einmal, die alte bleibt", async () => {
    const a = await app(); await a.S.sGet(DF, {}); stumm = true; void a.R.setzen(ARGS).catch(() => {}); await zeit(4000);
    expect(liegt()).toHaveLength(1); expect(noten()).toHaveLength(1);
    const b = await app(); stumm = false; void b.S.ausstandSenden(); await zeit(3000); void b.F.folgenWarten.nachholen(); await zeit(5000);
    expect(noten().map((x) => x.refId || x.id)).toEqual(["alt", "21.12-27.12.26:b0:t0:p0"]); expect(liegt()).toEqual([]);
    void b.F.folgenWarten.nachholen(); await zeit(3000); expect(noten()).toHaveLength(2);
  });
  it("App weg, als die Note schon in der Schlange lag, die Folge aber noch als offen galt : die Nachholung wartet die Schlange ab, eine Note", async () => {
    const a = await app(); await a.S.sGet(DF, {}); await a.S.sGet(NOTE, {}); stumm = true; void a.R.setzen(ARGS).catch(() => {}); let zeile = null;
    for (let i = 0; i < 100 && !zeile; i++) { await zeit(100); zeile = globalThis.localStorage.getItem(VOR + "konto-A"); }
    await zeit(12000); expect(a.S.ausstehendeSchreibungen().some((x) => x.key === NOTE)).toBe(true); globalThis.localStorage.setItem(VOR + "konto-A", zeile);
    const b = await app(); stumm = false; noteHaengt = true; void b.S.ausstandSenden(); await zeit(3000); expect(lies(DF)["21.12-27.12.26_probe paul"]).toBeTruthy();   // der Befund ist da, die Note noch nicht
    void b.F.folgenWarten.nachholen(); await zeit(500); expect(liegt()).toHaveLength(1);   // die Schlange zuerst
    noteHaengt = false; void b.S.ausstandSenden(); await zeit(90000); void b.S.ausstandSenden(); await zeit(5000); void b.F.folgenWarten.nachholen(); await zeit(8000); expect(noten()).toHaveLength(2); expect(liegt()).toEqual([]);
  });
  it("inzwischen zurückgenommen : die liegengebliebene Folge tut nichts mehr", async () => {
    const a = await app(); await a.S.sGet(DF, {}); stumm = true; void a.R.setzen(ARGS).catch(() => {}); await zeit(4000); const zeile = globalThis.localStorage.getItem(VOR + "konto-A"); expect(zeile).toBeTruthy();
    const l = lagerNeu(); l.setItem(VOR + "konto-A", zeile); vi.stubGlobal("localStorage", l); globalThis.window.localStorage = l; stumm = false;   // die Basis sagt : kein Befund
    const b = await app(); void b.F.folgenWarten.nachholen(); await zeit(5000); expect(noten()).toHaveLength(1); expect(liegt()).toEqual([]);
  });
  it("« Krank gemeldet » : eine Krankmeldung, auch wenn die Folge zweimal läuft", async () => {
    const { R, F } = await app(); await fertig(R.setzen({ ...ARGS, grundId: "krank" })); const K = [...tisch.keys()].find((k) => (tisch.get(k).value || "").includes("krank-df-")); expect(K).toBeTruthy(); const n = () => tisch.get(K).value.split('"krank-df-').length - 1, vorher = n();
    const ts = lies(DF)["21.12-27.12.26_probe paul"].schichten["b0:t0:p0"].ts; globalThis.localStorage.setItem(VOR + "konto-A", JSON.stringify([{ id: "21.12-27.12.26_probe paul|b0:t0:p0", tag: ARGS.tag, name: ARGS.name, schichtKey: ARGS.schichtKey, ts, krank: { name: ARGS.name, maId: "ma-1", tag: ARGS.schichtDatum, akteur: "x", baustelle: "Musterbau" } }]));
    void F.folgenWarten.nachholen(); await zeit(5000); expect(n()).toBe(vorher); expect(liegt()).toEqual([]);
  });
  it("Schlüssel aus : wie gestern, nichts auf dem Gerät", async () => { karte = {}; const { R } = await app(); await fertig(R.setzen(ARGS)); expect(noten()).toHaveLength(2); expect(liegt()).toEqual([]); });
});
