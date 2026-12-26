// Z3 26.12 (netz:nicht_warten_1226) — « Team melden (Sakra) » : die Meldung liegt auf dem Gerät, bevor etwas gelesen wird. Erfundene Daten.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const h = vi.hoisted(() => ({ an: "an", konto: "A", wartet: [], magasin: {}, gelesen: true, melden: null, sende: null }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterWertGemerkt: (k) => (k === "netz:nicht_warten_1226" ? h.an : undefined) }));
vi.mock("../../../lib/letzterStand1225.js", async (o) => ({ ...(await o()), kontoHier: () => h.konto }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), ausstehendeSchreibungen: () => h.wartet, frischGelesen: () => h.gelesen, sGet: async () => h.magasin, netzStummJetzt: () => false }));
vi.mock("../repository.js", () => ({ zeitbefundRepository: { melden: (...a) => h.melden(...a) } }));
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { sende: (...a) => h.sende(...a) } }));
import { eKey } from "../adapter.js";
import { ZEITBEFUND_WARTET, zeitbefundeHier, zeitbefundeNachholen, zeitbefundReiheLegen, zeitbefundZuerstLegen } from "../zeitbefundWarten1226.js";
const A = { sid: "s1", tag: "2026-12-23", person: { name: "Probe Paul" }, ort: { weekTag: "21.12-27.12.26", bi: 0, d: 2, pi: 1 }, status: "abwesend", heute: "2026-12-23" }, K = eKey("21.12-27.12.26", 0, 2, 1), AM = "2026-12-23T08:00:00.000Z";
const alt = () => localStorage.setItem(ZEITBEFUND_WARTET + "A", JSON.stringify([{ id: "x", am: AM, befehl: "melden", args: A }]));
beforeEach(() => { const m = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } });
  Object.assign(h, { an: "an", konto: "A", wartet: [], magasin: {}, gelesen: true, melden: vi.fn(async () => ({})), sende: vi.fn(async () => ({})) }); });
afterEach(() => vi.unstubAllGlobals());
describe("Sakra meldet sein Team : zuerst auf dem Gerät", () => {
  it("im selben Augenblick wie der Druck gelegt ; fertig : weg", async () => {
    let da; const lauf = zeitbefundZuerstLegen("melden", A, () => new Promise((r) => { da = r; })); expect(zeitbefundeHier()[0]).toMatchObject({ befehl: "melden", args: A }); da("ok"); expect(await lauf).toBe("ok"); expect(zeitbefundeHier()).toEqual([]);
  });
  it("App weg, neu geöffnet : einmal durch dieselbe Tür, mit dem Tag des Drucks", async () => {
    alt(); expect(await zeitbefundeNachholen()).toBe(true); expect(h.melden.mock.calls).toEqual([[A]]); expect(zeitbefundeHier()).toEqual([]); expect(h.sende).not.toHaveBeenCalled();
  });
  it("jemand hat inzwischen entschieden : es bleibt so ; ein älterer Stand hält die Meldung nicht auf", async () => {
    alt(); h.magasin = { [K]: { st: "anwesend", ts: "2026-12-23T09:00:00.000Z" } }; await zeitbefundeNachholen(); expect(h.melden).not.toHaveBeenCalled(); expect(zeitbefundeHier()).toEqual([]);
    alt(); h.magasin = { [K]: { st: "anwesend", ts: "2026-12-23T07:00:00.000Z" } }; await zeitbefundeNachholen(); expect(h.melden).toHaveBeenCalledTimes(1);
  });
  it("noch kein Netz, nicht gelesen oder noch in der Schlange : sie bleibt", async () => {
    alt(); h.gelesen = false; expect(await zeitbefundeNachholen()).toBe(false); h.gelesen = true; h.wartet = [{ key: "state:anwesen" }]; expect(await zeitbefundeNachholen()).toBe(false); expect(h.melden).not.toHaveBeenCalled();
    h.wartet = []; h.melden = async () => { throw new TypeError("Failed to fetch"); }; expect(await zeitbefundeNachholen()).toBe(false); expect(zeitbefundeHier()).toHaveLength(1);
  });
  it("ein Nein nach dem Öffnen : die Einsatzleitung bekommt es mit Grund ; kommt auch das nicht an, bleibt die Meldung", async () => {
    alt(); h.melden = async () => { throw new Error("Der Monat ist geschlossen"); }; h.sende = vi.fn(async () => { throw new TypeError("Failed to fetch"); }); expect(await zeitbefundeNachholen()).toBe(false); expect(zeitbefundeHier()).toHaveLength(1);
    h.sende = vi.fn(async () => ({})); expect(await zeitbefundeNachholen()).toBe(true); expect(h.sende.mock.calls[0][0]).toMatchObject({ an: "dispo:einsatzleiter" }); expect(h.sende.mock.calls[0][0].text).toContain("Der Monat ist geschlossen"); expect(zeitbefundeHier()).toEqual([]);
  });
  it("Schlüssel aus, oder ein anderes Konto : nichts gelegt, nichts geschickt", async () => {
    alt(); h.konto = "B"; await zeitbefundeNachholen(); expect(h.melden).not.toHaveBeenCalled(); h.an = "aus"; h.konto = "C"; await zeitbefundZuerstLegen("melden", A, async () => { expect(zeitbefundeHier()).toEqual([]); });
  });
  it("jeder Druck hat eine Nummer für den Verlauf ; steht der Zustand schon (die Schlange war schneller), holt dieselbe Tür nur nach, was fehlt", async () => {
    let x; await zeitbefundZuerstLegen("melden", A, async (y) => { x = y; expect(zeitbefundeHier()[0].nr).toBe(y.druck.id); }); expect(x.druck.id).toMatch(/^zb-/); expect(x.druck.nachtrag).toBeUndefined();
    const mitNr = () => localStorage.setItem(ZEITBEFUND_WARTET + "A", JSON.stringify([{ id: "x", am: AM, befehl: "melden", args: A, nr: "zb-1" }]));
    mitNr(); h.magasin = { [K]: { st: "abwesend", ts: "2026-12-23T08:00:04.000Z" } }; await zeitbefundeNachholen(); expect(h.melden.mock.calls).toEqual([[{ ...A, druck: { id: "zb-1", nachtrag: true } }]]); expect(zeitbefundeHier()).toEqual([]);
    mitNr(); h.magasin = { [K]: { st: "anwesend", ts: "2026-12-23T08:00:04.000Z" } }; await zeitbefundeNachholen(); expect(h.melden).toHaveBeenCalledTimes(1); expect(zeitbefundeHier()).toEqual([]);
  });
  it("eine Reihe (« Alle anwesend ») : alle liegen vor der ersten, sie gehen der Reihe nach ; Überspringen und Abbruch wie bisher", async () => {
    const B = (pi) => ({ ...A, ort: { ...A.ort, pi } }), reihe = [B(1), B(2), B(3)]; let los; const erste = new Promise((r) => { los = r; }), folge = [];
    const lauf = zeitbefundReiheLegen("qualifizieren", reihe, async (a) => { folge.push(a.ort.pi); if (a.ort.pi === 1) await erste; }); expect(zeitbefundeHier()).toHaveLength(3); await Promise.resolve(); await new Promise((r) => setTimeout(r)); expect(folge).toEqual([1]); los();
    expect((await lauf).gelegt).toEqual(reihe); expect(folge).toEqual([1, 2, 3]); expect(zeitbefundeHier()).toEqual([]);
    const s = await zeitbefundReiheLegen("qualifizieren", reihe, async (a) => { if (a.ort.pi === 2) throw new Error("inzwischen"); }, (e) => e.message === "inzwischen"); expect(s.fehler).toBe(null); expect(s.gelegt.map((a) => a.ort.pi)).toEqual([1, 3]);
    const n = await zeitbefundReiheLegen("qualifizieren", reihe, async (a) => { if (a.ort.pi === 2) throw new Error("Monat zu"); }); expect(n.fehler.message).toBe("Monat zu"); expect(n.gelegt.map((a) => a.ort.pi)).toEqual([1]); expect(zeitbefundeHier()).toEqual([]);
  });
});
