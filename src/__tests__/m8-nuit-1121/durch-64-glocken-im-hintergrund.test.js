// ============================================================
//  M8.conf2 · nuit 21.11.2026 · n°64 — LE CONSTAT DE DURCHFÜHRUNG N'ATTEND
//  PLUS SES CLOCHES (règle du train n°1 ; OUI de M3, 607w).
//
//  `durchfuehrungRepository.setzen` attendait `notificationsRepository.sende`
//  et `zurueckziehen` : une porte de cloche MUETTE figeait le geste (bouton
//  occupé sans fin) et, derrière lui, toute la file sérialisée du magasin.
//  Les cloches partent maintenant en tâche de fond, dans l'ordre où les gestes
//  les demandent ; une cloche muette ne retient la suivante que 4 s ; un refus
//  est avalé, comme avant. Le constat, lui, est écrit avant — inchangé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { durchfuehrungRepository, DF_GLOCKE_FRIST_MS, _dfGlockenRuhe } from "../../modules/durchfuehrung/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { DURCH_KEY, statusVon } from "../../modules/durchfuehrung/logic.js";

const TAG = "16.11-22.11.26", NAME = "Erfunden, Berta", KEY = "b0:t2:p0";
const negativ = { tag: TAG, name: NAME, maId: "ma-erfunden", schichtKey: KEY, status: "nicht_durchgefuehrt", grundId: "nicht_erschienen",
  akteur: "Erfunden, Dispo", rolle: "einsatzplaner", baustelle: "ERFUNDEN-NORD", schichtDatum: "2026-11-18" };
const innerhalb = (p, ms) => Promise.race([p.then(() => "fertig"), new Promise((r) => setTimeout(() => r("haengt"), ms))]);
const status = async () => statusVon(await sGet(DURCH_KEY, {}), TAG, NAME, KEY);

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(async () => { vi.restoreAllMocks(); vi.useRealTimers(); await _dfGlockenRuhe(); });

describe("n°64 — le constat n'attend pas ses cloches", () => {
  it("porte MUETTE : la cloche ne répond jamais — le constat rend la main, il est écrit", async () => {
    vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {}));
    expect(await innerhalb(durchfuehrungRepository.setzen(negativ), 1500)).toBe("fertig");
    expect(await status()).toBe("nicht_durchgefuehrt");
  });

  it("porte MUETTE au retrait : rétablir la Schicht rend la main aussi", async () => {
    await durchfuehrungRepository.setzen(negativ); await _dfGlockenRuhe();
    vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(() => new Promise(() => {}));
    expect(await innerhalb(durchfuehrungRepository.setzen({ ...negativ, status: "offen", grundId: "" }), 1500)).toBe("fertig");
    expect(await status()).toBe("offen");
  });

  it("porte QUI LÈVE : le refus de la cloche est avalé, le constat tient", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(notificationsRepository, "sende").mockRejectedValue(new Error("42501"));
    await expect(durchfuehrungRepository.setzen(negativ)).resolves.toMatchObject({ st: "nicht_durchgefuehrt" });
    await _dfGlockenRuhe();
    expect(warn.mock.calls.some((c) => String(c[0]).includes("[durchfuehrung] notification"))).toBe(true);
    expect(await status()).toBe("nicht_durchgefuehrt");
  });

  it("file ORDONNÉE : la cloche posée puis retirée arrivent dans l'ordre des gestes", async () => {
    const ordre = [];
    vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { await new Promise((r) => setTimeout(r, 30)); ordre.push("sende:" + n.id); });
    vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (id) => { ordre.push("zurueck:" + id); });
    await durchfuehrungRepository.setzen(negativ);
    await durchfuehrungRepository.setzen({ ...negativ, status: "offen", grundId: "" });
    await _dfGlockenRuhe();
    const id = `durchfuehrung:${TAG}:${KEY}`;
    expect(ordre.indexOf("sende:" + id)).toBeGreaterThanOrEqual(0);
    expect(ordre.indexOf("zurueck:" + id)).toBeGreaterThan(ordre.indexOf("sende:" + id));
  });

  it("borne : une cloche muette ne retient la suivante que DF_GLOCKE_FRIST_MS (4 s)", async () => {
    expect(DF_GLOCKE_FRIST_MS).toBe(4000);
    vi.useFakeTimers();
    const ordre = [];
    vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {}));
    vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (id) => { ordre.push(id); });
    await durchfuehrungRepository.setzen(negativ);
    await durchfuehrungRepository.setzen({ ...negativ, status: "offen", grundId: "" });
    await vi.advanceTimersByTimeAsync(DF_GLOCKE_FRIST_MS - 100);
    expect(ordre).toEqual([]);
    await vi.advanceTimersByTimeAsync(200);
    expect(ordre).toEqual([`durchfuehrung:${TAG}:${KEY}`]);
  });
});
