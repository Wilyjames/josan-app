// 11.11.2026 · M1.ba-04 — geste terrain « Durchführung hors ligne » (ba04-9).
// Mesuré au banc local (390 px, TL et EL, réseau coupé) : ✓ Durchgeführt sur une Schicht du mois EN COURS →
// « Stand des Monatsabschlusses nicht lesbar — wie geschlossen behandelt: Grund ist Pflicht … », rien en file.
// Rejoué sur m1/ba-01-zeit-offline-1111 @b611892fbc : sa correction (zeitbefund abschlussKontext) ne couvre pas
// `korrekturKontext` de la Durchführung. Même règle que ba-01 : mois en cours + appareil hors ligne + dernière
// lecture « pas clos » → le constat passe (et part en file). Mois passé, ou panne avec l'appareil en ligne :
// décision (b) du 06.11 inchangée. La lecture tombée est simulée par leseFehlerFuer(state:monatsabschluss).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: (k) => k === "state:monatsabschluss" }));

const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
const { durchfuehrungRepository } = await import("../repository.js");
const { DURCH_KEY, dwKey } = await import("../logic.js");

const basis = { tag: "03.08-09.08.26", name: "Ida Roth (erfunden)", maId: "MA-BA04-9", schichtKey: "b0:t0:p0",
  akteur: "Einsatzleitung", baustelle: "BA04-9-BAU", schichtDatum: "2026-08-03" };
const vorher = { ...basis, tag: "27.07-02.08.26", schichtDatum: "2026-07-28" };
const netz = (an) => vi.stubGlobal("navigator", { ...(globalThis.navigator || {}), onLine: an });
const st = async (b) => (((await sGet(DURCH_KEY, {}))[dwKey(b.tag, b.name)] || {}).schichten || {})[b.schichtKey];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-08-05T10:00:00Z") });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("ba04-9 · Durchführung hors ligne, mois en cours", () => {
  it("① appareil HORS LIGNE, mois EN COURS : ✓ Durchgeführt passe sans motif", async () => {
    netz(false);
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    expect((await st(basis)).st).toBe("durchgefuehrt");
  });
  it("② le geste de masse, hors ligne, mois en cours : la ligne n'est pas écartée", async () => {
    netz(false);
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: basis.tag, akteur: "Einsatzleitung",
      eintraege: [{ name: basis.name, schichtKey: basis.schichtKey, datum: basis.schichtDatum }] });
    expect(res.anzahl).toBe(1);
    expect(res.uebersprungen || []).toHaveLength(0);
  });
  it("témoin · appareil EN LIGNE (panne du serveur) : décision (b), refus nommé", async () => {
    netz(true);
    await expect(durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" })).rejects.toThrow(/nicht lesbar.*wie geschlossen behandelt/);
    expect(await st(basis)).toBeUndefined();
  });
  it("témoin · hors ligne, mois PASSÉ : décision (b), refus nommé", async () => {
    netz(false);
    await expect(durchfuehrungRepository.setzen({ ...vorher, status: "durchgefuehrt" })).rejects.toThrow(/nicht lesbar.*wie geschlossen behandelt/);
  });
});
