// ============================================================
//  T42 · MOIS CLOS · lohn:klaerung_monat_real (AUS par défaut). DONNÉES INVENTÉES.
//  Un cas ouvert SANS « monat » prend le mois courant pour son numéro (nm), mais le verrou du mois clos
//  (L08) ne regardait que « monat ». AUS : comme aujourd'hui, le cas s'ouvre dans un mois clos.
//  EIN : le verrou lit nm — refus « geschlossen », rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { lohnKlaerungRepository, LOHN_KLAERUNG_KEY as KEY } from "../klaerung.js";
import { klaerungMonatRealSetzen } from "../klaerungMonatSchalter.js";

beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-15T09:00:00.000Z"));
  await sSet("state:monatsabschluss", { "2026-10": { monat: "2026-10", status: "geschlossen" } });
});
afterEach(() => { klaerungMonatRealSetzen(null); vi.useRealTimers(); });
const zaehle = async () => ((await sGet(KEY, [])) || []).length;

describe("AUS (la prod d'aujourd'hui)", () => {
  beforeEach(() => klaerungMonatRealSetzen(false));
  it("sans « monat », le cas s'ouvre alors que son mois réel 2026-10 est clos", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "Ma Test", grund: "unklar" }, "Test A");
    expect(f.monat).toBe("");
    expect(await zaehle()).toBe(1);
  });
  it("avec « monat » clos : refus, comme L08", async () => {
    await expect(lohnKlaerungRepository.anlegen({ name: "Ma Test", monat: "2026-10", grund: "unklar" }, "Test A")).rejects.toThrow(/geschlossen/);
  });
});

describe("EIN (lohn:klaerung_monat_real)", () => {
  beforeEach(() => klaerungMonatRealSetzen(true));
  it("sans « monat », le verrou lit le mois réel 2026-10 : refus, rien écrit", async () => {
    await expect(lohnKlaerungRepository.anlegen({ name: "Ma Test", grund: "unklar" }, "Test A")).rejects.toThrow(/2026-10.*geschlossen/);
    expect(await zaehle()).toBe(0);
  });
  it("sans « monat », mois réel ouvert : le cas s'ouvre, « monat » reste vide comme avant", async () => {
    vi.setSystemTime(new Date("2026-11-03T09:00:00.000Z"));
    const f = await lohnKlaerungRepository.anlegen({ name: "Ma Test", grund: "unklar" }, "Test A");
    expect(f.monat).toBe("");
    expect(await zaehle()).toBe(1);
  });
  it("« monat » ouvert explicite dans un mois courant clos : seul « monat » compte", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "Ma Test", monat: "2026-09", grund: "unklar" }, "Test A");
    expect(f.monat).toBe("2026-09");
  });
});
