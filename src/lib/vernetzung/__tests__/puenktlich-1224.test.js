// Lot 6d : l'app se réveille juste après la fin d'un délai (une petite question par passage, un seul réveil).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { weckMs, puenktlichWecken, _bancPuenktlichLeeren, NACH_TIC_MS } from "../puenktlich1224.js";
import { TAKT_MS } from "../laufTakt1221.js";

const T0 = Date.parse("2026-12-24T10:00:30Z"), um = (s) => new Date(T0 + s * 1000).toISOString();
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(T0); }); afterEach(() => { _bancPuenktlichLeeren(); vi.useRealTimers(); });
const gesten = () => [{ id: "a", puenktlich: true }, { id: "b" }];

describe("puenktlich1224", () => {
  it("le réveil : la minute qui suit la fin, plus le temps du tic ; jamais dans le passé ; rien au-delà du prochain passage", () => {
    expect(weckMs(um(20), T0)).toBe(30000 + NACH_TIC_MS); expect(weckMs(um(-600), T0)).toBe(60000);
    expect(weckMs(um(TAKT_MS / 1000 + 120), T0)).toBe(null); expect([null, "", "quatsch"].map((x) => weckMs(x, T0))).toEqual([null, null, null]);
  });
  it("seuls les gestes à l'heure sont demandés ; un seul réveil, le dernier posé", async () => {
    const fragen = vi.fn(async () => um(20)), los = vi.fn(async () => {});
    await puenktlichWecken(los, { fragen, gesten }); await puenktlichWecken(los, { fragen, gesten }); expect(fragen).toHaveBeenCalledWith(["a"]);
    await vi.advanceTimersByTimeAsync(30000 + NACH_TIC_MS - 1); expect(los).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2); expect(los).toHaveBeenCalledTimes(1); await vi.advanceTimersByTimeAsync(TAKT_MS); expect(los).toHaveBeenCalledTimes(1);
  });
  it("aucun geste à l'heure : aucune question ; fonction absente du serveur ou panne : pas de réveil, pas d'erreur", async () => {
    const fragen = vi.fn(); expect(await puenktlichWecken(vi.fn(), { fragen, gesten: () => [{ id: "b" }] })).toBe(null); expect(fragen).not.toHaveBeenCalled();
    expect(await puenktlichWecken(vi.fn(), { fragen: async () => null, gesten })).toBe(null); expect(await puenktlichWecken(vi.fn(), { fragen: async () => { throw new Error("weg"); }, gesten })).toBe(null); expect(vi.getTimerCount()).toBe(0);
  });
});
