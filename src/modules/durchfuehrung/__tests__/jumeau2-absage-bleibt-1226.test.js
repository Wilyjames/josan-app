import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { absageBleibtSetzen, mitAbsageFrage, abgesagtSatz, ABGESAGT_TEXT } from "../absageTor1226.js";

const welt = vi.hoisted(() => ({ st: "abgelehnt", week: true }));
vi.mock("../../bestaetigung/planTor.js", async (o) => ({ ...(await o()), planWocheLesen: async () => (welt.week ? { tag: "KWX", monday: "2026-12-21" } : undefined) }));
vi.mock("../../bestaetigung/repository.js", async (o) => ({ ...(await o()), bestaetigungRepository: { list: async () => ({ conf: {}, conf2: {} }) } }));
vi.mock("../../bestaetigung/logic.js", async (o) => ({ ...(await o()), wochenStatus: () => new Map([["a", { st: welt.st }], ["b", { st: "bestaetigt" }]]) }));
vi.mock("../../../lib/woche.js", async (o) => ({ ...(await o()), weekEinsaetze: () => [
  { id: "a", name: "Erfundene Eins", block: 0, tag: 0, pi: 0 }, { id: "b", name: "Erfundener Zwei", block: 0, tag: 0, pi: 1 }] }));

const { durchfuehrungRepository } = await import("../repository.js");
const { DURCH_KEY, dwKey, dsKey } = await import("../logic.js");
const { sGet, sSet } = await import("../../../lib/storage.js");
const A = { name: "Erfundene Eins", schichtKey: dsKey({ block: 0, tag: 0, pi: 0 }), datum: "2026-12-21" };
const B = { name: "Erfundener Zwei", schichtKey: dsKey({ block: 0, tag: 0, pi: 1 }), datum: "2026-12-21" };
const st = async (z) => (((await sGet(DURCH_KEY, {}))[dwKey("KWX", z.name)] || {}).schichten || {})[z.schichtKey]?.st || "offen";
const eins = (z, extra = {}) => durchfuehrungRepository.setzen({ tag: "KWX", name: z.name, schichtKey: z.schichtKey, schichtDatum: z.datum, status: "durchgefuehrt", akteur: "Test", ...extra });

describe("JUMEAU-2 26.12 — une Absage vivante ne devient pas « durchgeführt » en silence", () => {
  beforeEach(async () => { welt.st = "abgelehnt"; welt.week = true; await sSet(DURCH_KEY, {}); absageBleibtSetzen(true); });
  afterEach(() => absageBleibtSetzen(null));

  it("un par un : refus dit, rien d'écrit ; avec trotzAbsage c'est écrit", async () => {
    await expect(eins(A)).rejects.toMatchObject({ absage: true, message: ABGESAGT_TEXT });
    expect(await st(A)).toBe("offen");
    await eins(A, { trotzAbsage: true });
    expect(await st(A)).toBe("durchgefuehrt");
  });
  it("en lot : la refusée reste ouverte et revient par son nom, l'autre est écrite", async () => {
    const r = await durchfuehrungRepository.alleDurchgefuehrt({ tag: "KWX", eintraege: [A, B], akteur: "Test" });
    expect(r.anzahl).toBe(1); expect(r.abgesagt.map((z) => z.name)).toEqual([A.name]);
    expect([await st(A), await st(B)]).toEqual(["offen", "durchgefuehrt"]);
    expect(abgesagtSatz(r.abgesagt)).toBe("Hat abgesagt, bleibt offen: Erfundene Eins");
  });
  it("« nicht durchgeführt » reste libre", async () => {
    await eins(A, { status: "nicht_durchgefuehrt", grundId: "krank" });
    expect(await st(A)).toBe("nicht_durchgefuehrt");
  });
  it("un vieux nein redevenu ouvert, une semaine illisible, la clé éteinte : comme hier", async () => {
    welt.st = "offen"; await eins(A); expect(await st(A)).toBe("durchgefuehrt");
    await sSet(DURCH_KEY, {}); welt.st = "abgelehnt"; welt.week = false; await eins(A); expect(await st(A)).toBe("durchgefuehrt");
    await sSet(DURCH_KEY, {}); welt.week = true; absageBleibtSetzen(false); await eins(A); expect(await st(A)).toBe("durchgefuehrt");
  });
  it("l'écran demande une fois : non = rien, oui = le geste repasse avec trotzAbsage", async () => {
    const tun = vi.fn(async (m) => { if (!m.trotzAbsage) throw Object.assign(new Error("x"), { absage: true }); return "ok"; });
    expect(await mitAbsageFrage("t", tun, async () => false)).toEqual({ nein: true });
    expect(tun).toHaveBeenCalledTimes(1);
    expect(await mitAbsageFrage("t", tun, async () => true)).toBe("ok");
    tun.mockClear(); expect(await mitAbsageFrage("t", tun, async () => true, true)).toBe("ok"); expect(tun.mock.calls).toEqual([[{ trotzAbsage: true }]]);
    await expect(mitAbsageFrage("t", async () => { throw new Error("autre"); }, async () => ({ ok: true }))).rejects.toThrow("autre");
  });
});
