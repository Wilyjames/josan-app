// A4 · 24.12 — ma:netz_stumm_1223 : « Feierabend » quand le réseau est annoncé mais muet. Avant : rien à l'écran, tant que l'appel restait suspendu.
import { describe, it, expect, vi, beforeEach } from "vitest";
vi.hoisted(() => { const m = new Map(); globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; });
const h = vi.hoisted(() => ({ an: true, rpc: null }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => k === "ma:netz_stumm_1223" && h.an }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) }, rpc: (...a) => h.rpc(...a) } }));
import { statusMelden, wartetText } from "../checkinStatus.js";
import { statusWartende, statusHierWartend, STATUS_WARTET_KEY } from "../statusWarteschlange.js";
const G = { ref: "w:0:3:m1", status: "feierabend" }, bald = (p, ms = 60) => Promise.race([p, new Promise((r) => setTimeout(() => r("offen"), ms))]);
beforeEach(() => { localStorage.removeItem(STATUS_WARTET_KEY); h.an = true; });
describe("Netz antwortet nicht: Feierabend", () => {
  it("still: gespeichert mit seiner Uhrzeit, und gesagt; kommt die Antwort doch, wartet nichts mehr", async () => {
    let da; h.rpc = () => new Promise((r) => { da = r; }); const vorher = Date.now();
    const r = await statusMelden({ ...G, vorOrtAm: "2026-12-24T06:00:00.000Z" }, { ms: 20 });
    expect(r).toEqual({ ok: true, wartet: true, stumm: true }); expect(wartetText(r)).toMatch(/^Netz antwortet nicht/);
    expect(statusWartende().map((x) => x.status)).toEqual(["vorort", "feierabend"]); expect(new Date(statusWartende()[1].am).getTime()).toBeLessThan(vorher + 20); expect(statusHierWartend()).toHaveLength(2);
    da({ data: {}, error: null }); await vi.waitFor(() => expect(statusWartende()).toEqual([]));
  });
  it("Antwort rechtzeitig, auch ein Nein: diese Antwort, nichts bleibt liegen", async () => {
    h.rpc = async () => ({ data: {}, error: null }); expect(await statusMelden(G, { ms: 50 })).toMatchObject({ ok: true }); expect(statusWartende()).toEqual([]);
    h.rpc = async () => ({ error: { code: "22023", message: "Schicht findet nicht statt" } }); expect(await statusMelden({ ...G, status: "vorort" }, { ms: 50 })).toEqual({ ok: false, fehler: "Diese Schicht findet nicht statt." });
  });
  it("Schlüssel aus: wie bisher, nur die Antwort", async () => { h.an = false; h.rpc = () => new Promise(() => {}); expect(await bald(statusMelden(G, { ms: 5 }))).toBe("offen"); expect(statusWartende()).toEqual([]); });
});
