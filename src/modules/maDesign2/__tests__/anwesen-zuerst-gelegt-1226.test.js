// Z3 26.12 (netz:nicht_warten_1226) — « Vor Ort », « Feierabend » : die Anwesenheit liegt auf dem Gerät, bevor sie gelesen wird. Erfundene Daten.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const h = vi.hoisted(() => ({ an: "an", konto: "A", wartet: [], magasin: {}, gelesen: true }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterWertGemerkt: (k) => (k === "netz:nicht_warten_1226" ? h.an : undefined) }));
vi.mock("../../../lib/letzterStand1225.js", async (o) => ({ ...(await o()), kontoHier: () => h.konto }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), ausstehendeSchreibungen: () => h.wartet, frischGelesen: () => h.gelesen, sSeriell: (k, fn) => fn(), sGet: async () => (h.gelesen ? h.magasin : {}), sSet: async (k, v) => { h.magasin = v; } }));
import { ANWESEN_WARTET, anwesenHier, anwesenNachholen, anwesenZuerstLegen } from "../plan/anwesenWarten1226.js";
const W = { st: "feierabend", ts: "2026-12-23T14:02:00.000Z", name: "Probe Paul" };
const alt = () => localStorage.setItem(ANWESEN_WARTET + "A", JSON.stringify([{ id: "b0:t2:p0", am: W.ts, wert: W }]));
beforeEach(() => { const m = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } });
  Object.assign(h, { an: "an", konto: "A", wartet: [], gelesen: true, magasin: { "b0:t2:p0": { st: "vorort", ts: "2026-12-23T06:00:00.000Z" }, "b1:t2:p0": { st: "vorort" } } }); });
afterEach(() => vi.unstubAllGlobals());
describe("Anwesenheit : zuerst auf dem Gerät", () => {
  it("im selben Augenblick wie der Druck gelegt ; fertig : weg ; ein neuerer Druck bleibt", async () => {
    let eins; const a = anwesenZuerstLegen("b0:t2:p0", { ...W, st: "vorort" }, () => new Promise((r) => { eins = r; })); expect(anwesenHier()).toHaveLength(1);
    await new Promise((r) => setTimeout(r, 5)); let zwei; const b = anwesenZuerstLegen("b0:t2:p0", W, () => new Promise((r) => { zwei = r; })); eins(); await a; expect(anwesenHier()[0].wert.st).toBe("feierabend"); zwei(); await b; expect(anwesenHier()).toEqual([]);
  });
  it("App weg, neu geöffnet : nur diese Schicht wird gesetzt, alles andere bleibt", async () => {
    alt(); expect(await anwesenNachholen()).toBe(true); expect(h.magasin).toEqual({ "b0:t2:p0": W, "b1:t2:p0": { st: "vorort" } }); expect(anwesenHier()).toEqual([]);
  });
  it("inzwischen hat jemand etwas Neueres gesetzt : es bleibt stehen", async () => {
    alt(); const neuer = { st: "abwesend", ts: "2026-12-23T15:00:00.000Z" }; h.magasin = { "b0:t2:p0": neuer }; expect(await anwesenNachholen()).toBe(true); expect(h.magasin["b0:t2:p0"]).toBe(neuer);
  });
  it("die Liste ist nicht gelesen, oder liegt noch in der Schlange : nichts geschrieben, der Druck bleibt", async () => {
    alt(); const vorher = h.magasin; h.gelesen = false; expect(await anwesenNachholen()).toBe(false); expect(h.magasin).toBe(vorher);
    h.gelesen = true; h.wartet = [{ key: "state:anwesen" }]; expect(await anwesenNachholen()).toBe(false); expect(anwesenHier()).toHaveLength(1);
  });
  it("Schlüssel aus, oder ein anderes Konto : nichts gelegt, nichts geschickt", async () => {
    alt(); h.konto = "B"; await anwesenNachholen(); expect(h.magasin["b0:t2:p0"].st).toBe("vorort"); h.an = "aus"; h.konto = "C"; await anwesenZuerstLegen("x", W, async () => { expect(anwesenHier()).toEqual([]); });
  });
});
