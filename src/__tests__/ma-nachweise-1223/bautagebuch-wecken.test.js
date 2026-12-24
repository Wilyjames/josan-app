// MA-2 · 23.12.2026 — Bautagebuch ohne Netz gespeichert, App neu geöffnet, Netz da : es geht hinaus, ohne dass der Sakra die Schicht wieder öffnet.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
const m = vi.hoisted(() => ({ wacheStarten: vi.fn() })); vi.mock("../../modules/bautagebuch/repository.js", () => m);
import { wartelistenWecken } from "../../data/wartelistenWecken.js";
const lager = (o) => ({ length: Object.keys(o).length, key: (i) => Object.keys(o)[i], getItem: (k) => o[k] ?? null });
beforeEach(() => m.wacheStarten.mockClear()); afterEach(() => vi.unstubAllGlobals());
const los = async (o) => { const l = lager(o); vi.stubGlobal("localStorage", l); await wartelistenWecken({ lager: l }); return m.wacheStarten.mock.calls.length; };
it("ein wartender Eintrag weckt die Sendung ; leere oder fehlende Liste nicht", async () => {
  expect(await los({ "bautagebuch:ausstehend": '[{"id":"x"}]' })).toBe(1); m.wacheStarten.mockClear();
  expect(await los({ "bautagebuch:ausstehend": "[]" })).toBe(0); expect(await los({ andere: "1" })).toBe(0); });
