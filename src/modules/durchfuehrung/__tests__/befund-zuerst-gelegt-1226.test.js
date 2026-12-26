// Z3 26.12 (netz:nicht_warten_1226) — der Druck « Nicht durchgeführt » liegt auf dem Gerät, bevor irgendetwas gefragt wird. Erfundene Daten.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const h = vi.hoisted(() => ({ an: "an", df: {}, wartet: [], tun: null }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterWertGemerkt: (k) => (k === "netz:nicht_warten_1226" ? h.an : undefined) }));
vi.mock("../../../lib/letzterStand1225.js", async (o) => ({ ...(await o()), kontoHier: () => h.konto }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async () => h.df, ausstehendeSchreibungen: () => h.wartet, netzStummJetzt: () => false }));
vi.mock("../../../lib/befehle.metier.js", () => ({ durchfuehrungAbschliessen: (...a) => h.tun(...a) }));
import { BEFUND_ANDERS_TEXT, BEFUND_WARTET, befundeHier, befundeNachholen, befundVerwerfen, befundZuerstLegen } from "../befundWarten1226.js";
const A = { tag: "21.12-27.12.26", name: "Probe Paul", schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", notiz: "" };
const steht = (st, x = {}) => ({ "21.12-27.12.26_probe paul": { schichten: { "b0:t0:p0": { st, ...x } } } });
const alt = () => localStorage.setItem(BEFUND_WARTET + "A", JSON.stringify([{ id: "21.12-27.12.26_probe paul|b0:t0:p0", am: "2026-12-23T08:00:00.000Z", gesehen: "offen", args: A }]));   // die App von vorhin wurde geschlossen
beforeEach(() => { const m = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } });
  Object.assign(h, { an: "an", konto: "A", df: {}, wartet: [], tun: vi.fn(async () => ({ ok: true })) }); });
afterEach(() => vi.unstubAllGlobals());
describe("Befund : zuerst auf dem Gerät", () => {
  it("im selben Augenblick wie der Druck gelegt ; fertig : weg", async () => {
    let da; const lauf = befundZuerstLegen(A, "offen", () => new Promise((r) => { da = r; })); expect(befundeHier()).toHaveLength(1);   // kein await davor
    await befundeNachholen(); expect(h.tun).not.toHaveBeenCalled(); da("fertig"); expect(await lauf).toBe("fertig"); expect(befundeHier()).toEqual([]);
  });
  it("ein Nein am Schirm : nichts bleibt ; war die Person schon weg, bleibt der Druck", async () => {
    const nein = async () => { throw new Error("Monat geschlossen"); }; await expect(befundZuerstLegen(A, "offen", nein)).rejects.toThrow(/geschlossen/); expect(befundeHier()).toEqual([]);
    vi.stubGlobal("document", { visibilityState: "hidden" }); await expect(befundZuerstLegen(A, "offen", nein)).rejects.toThrow(/geschlossen/); expect(befundeHier()).toHaveLength(1);
  });
  it("App weg, neu geöffnet : einmal durch dieselbe Tür, mit dem Stand, den die Person sah", async () => {
    alt(); expect(await befundeNachholen()).toBe(true); expect(h.tun).toHaveBeenCalledTimes(1); expect(h.tun.mock.calls[0][0]).toEqual({ ...A, gesehen: "offen" }); expect(befundeHier()).toEqual([]);
  });
  it("er steht schon da, oder liegt noch in der Schlange : kein zweites Mal", async () => {
    alt(); h.wartet = [{ key: "state:durchfuehrung" }]; expect(await befundeNachholen()).toBe(false); expect(befundeHier()).toHaveLength(1);
    h.wartet = []; h.df = steht("nicht_durchgefuehrt", { grundId: "nicht_erschienen", notiz: "" }); expect(await befundeNachholen()).toBe(true); expect(h.tun).not.toHaveBeenCalled(); expect(befundeHier()).toEqual([]);
  });
  it("jemand hat inzwischen anders entschieden : nichts überschrieben, der Grund bleibt lesbar, bis die Person ihn weglegt", async () => {
    alt(); h.df = steht("durchgefuehrt"); await befundeNachholen(); expect(h.tun).not.toHaveBeenCalled(); expect(befundeHier()[0].fehler).toBe(BEFUND_ANDERS_TEXT); await befundeNachholen(); expect(befundeHier()).toHaveLength(1);
    befundVerwerfen(befundeHier()[0].id); expect(befundeHier()).toEqual([]);
  });
  it("immer noch kein Netz : er bleibt, ohne Fehler ; ein echtes Nein bleibt mit Grund", async () => {
    alt(); h.tun = async () => { throw new TypeError("Failed to fetch"); }; expect(await befundeNachholen()).toBe(false); expect(befundeHier()[0].fehler).toBeUndefined();
    h.tun = async () => { throw new Error("Der Plan wurde geändert"); }; await befundeNachholen(); expect(befundeHier()[0].fehler).toBe("Der Plan wurde geändert");
  });
  it("ein anderes Konto sieht nichts ; Schlüssel aus : wie bisher", async () => {
    alt(); h.konto = "B"; expect(befundeHier()).toEqual([]); await befundeNachholen(); expect(h.tun).not.toHaveBeenCalled();
    h.an = "aus"; await befundZuerstLegen(A, "offen", async () => { expect(befundeHier()).toEqual([]); });
  });
});
