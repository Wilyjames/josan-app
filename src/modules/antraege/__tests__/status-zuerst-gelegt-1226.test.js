// Z3 26.12 (netz:nicht_warten_1226) — « Vor Ort » steht auf dem Telefon, bevor es losgeht ; eine Antwort räumt es weg, ein Nein auch.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const ls = new Map();
vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) });
const h = vi.hoisted(() => ({ an: "an", rpc: null }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterWertGemerkt: (k) => (k === "netz:nicht_warten_1226" ? h.an : undefined) }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: { user: { id: "A" } } } }) }, rpc: (...a) => h.rpc(...a) } }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), DEMO: false }));
const { statusMelden, wartendeStatusSenden } = await import("../checkinStatus.js");
const { statusWartende, statusWartendeRoh, STATUS_WARTET_KEY } = await import("../statusWarteschlange.js");
const { checkinAusfuehren } = await import("../../maHeute/checkin.js");
const G = { ref: "w:0:2:m", status: "vorort" }, platte = () => JSON.parse(ls.get(STATUS_WARTET_KEY) || "[]"), kurz = () => new Promise((r) => setTimeout(r, 30));
beforeEach(() => { ls.clear(); h.an = "an"; });
afterAll(() => vi.unstubAllGlobals());
describe("Status : zuerst auf dem Telefon", () => {
  it("noch keine Antwort : auf der Platte, aber nicht « wartet » am Schirm und nicht zweimal gesendet ; mit der Antwort weg", async () => {
    let da; h.rpc = vi.fn(() => new Promise((r) => { da = r; })); const lauf = statusMelden({ ...G, ref: "w:0:2:a" }); await kurz();
    expect(platte()).toMatchObject([{ konto: "A", ref: "w:0:2:a", status: "vorort" }]); expect(statusWartende()).toEqual([]); expect(statusWartendeRoh()).toBe("[]");
    await wartendeStatusSenden(); expect(h.rpc).toHaveBeenCalledTimes(1);
    da({ data: {}, error: null }); expect(await lauf).toMatchObject({ ok: true }); expect(platte()).toEqual([]);
  });
  it("Stille : wartet sichtbar ; die späte Antwort räumt auf", async () => {
    let da; h.rpc = () => new Promise((r) => { da = r; });
    expect(await statusMelden({ ...G, ref: "w:0:2:b" }, { ms: 20 })).toEqual({ ok: true, wartet: true, stumm: true }); expect(statusWartende()).toHaveLength(1);
    da({ data: {}, error: null }); await kurz(); expect(platte()).toEqual([]);
  });
  it("ein Nein am Schirm : nichts bleibt liegen", async () => {
    h.rpc = async () => ({ error: { code: "22023", message: "Schicht nicht im Plan" } });
    expect(await statusMelden(G)).toEqual({ ok: false, fehler: "Diese Schicht steht nicht im Plan." }); expect(platte()).toEqual([]);
  });
  it("Feierabend abgelehnt : bleibt, mit seinem Grund, und ist zu sehen", async () => {
    h.rpc = async () => ({ error: { code: "22023", message: "Schicht findet nicht statt" } });
    expect(await statusMelden({ ref: "w:0:2:c", status: "feierabend" })).toMatchObject({ ok: false, bleibt: true }); expect(statusWartende()).toMatchObject([{ status: "feierabend", abgelehnt: "Schicht findet nicht statt" }]);
  });
  it("« Ich bin vor Ort » : das Telefon hat den Status schon, während der Check-in noch schreibt ; abgelehnt : wieder weg", async () => {
    let gesehen; h.rpc = async () => ({ data: {}, error: null }); const o = { me: { id: "m" }, schicht: { ref: "w:0:2:d" } };
    await checkinAusfuehren({ ...o, sa: { checkinBuchen: async () => { gesehen = platte(); } } }); expect(gesehen).toHaveLength(1); expect(platte()).toEqual([]);
    await checkinAusfuehren({ ...o, sa: { checkinBuchen: async () => { throw new Error("nein"); } } }); expect(platte()).toEqual([]);
  });
  it("Schlüssel aus : nichts liegt vorher da", async () => { h.an = "aus"; h.rpc = async () => { expect(platte()).toEqual([]); return { data: {}, error: null }; }; expect(await statusMelden(G)).toMatchObject({ ok: true }); });
});
