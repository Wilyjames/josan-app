// C4 (23.12.) — Stammdaten nicht gelesen : kein « nicht mehr vorhanden », keine falsche Glocke.
import { afterEach, describe, expect, it, vi } from "vitest";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { namenUngelesen } from "../nameUngelesen1223.js";

vi.mock("../../notifications/repository.js", async (orig) => { const o = await orig(); return { ...o, notificationsRepository: { ...o.notificationsRepository, list: vi.fn(async () => []) } }; });
const { verwaltungRepository, VERWALTUNG_KEY } = await import("../repository.js");
const M = new Map(); globalThis.window = globalThis.window || globalThis; globalThis.window.storage = { get: async (k) => (M.has(k) ? { value: M.get(k) } : null), set: async (k, v) => { M.set(k, v); return { value: v }; }, delete: async (k) => { M.delete(k); }, list: async () => ({ keys: [...M.keys()] }) };
afterEach(() => _leseFehlerVergessen());

describe("Name nicht gelesen", () => {
  it("nur der Lesefehler der Stammdaten zählt ; danach wieder wie immer", () => {
    expect(namenUngelesen()).toBe(false); leseFehlerMelden("state:ist", new Error("weg")); expect(namenUngelesen()).toBe(false); leseFehlerMelden("app:stammdaten", new Error("weg")); expect(namenUngelesen()).toBe(true); _leseFehlerVergessen(); expect(namenUngelesen()).toBe(false);
  });
  it("die Glocke wartet, bis die Mitarbeiter gelesen sind", async () => {
    await window.storage.set(VERWALTUNG_KEY, JSON.stringify({ dokumentTypen: [{ id: "t", name: "Schein A", warnungTage: 30 }], maDokumente: [{ id: "d1", mitarbeiterId: "m-3", typId: "t", ablaufAm: "2029-12-20" }] }), true);
    leseFehlerMelden("app:stammdaten", new Error("weg")); const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: [], now: new Date("2030-01-02T10:00:00Z") });
    expect(r).toMatchObject({ geprueft: 1, gesendet: 0, ungelesen: true }); _leseFehlerVergessen();
    const da = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: [{ id: "m-3", name: "Alba Test" }], now: new Date("2030-01-02T10:00:00Z") }); expect(da.ungelesen).toBe(undefined); expect(da.gesendet).toBe(1);
  });
});
