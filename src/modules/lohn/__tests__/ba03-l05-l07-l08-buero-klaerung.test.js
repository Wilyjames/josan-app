// M1.ba-03b · L05, L07, L08 (audit M2 docs/AUDIT-1111/lohn.md, MINEURES). Repris des bancs .rouge de M2
// (src/modules/lohn/__tests__/audit-1111/l05…, l07…, l08…). DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { bueroRepository, bueroEchtesDatum } from "../buero.js";
import { lohnKlaerungRepository } from "../klaerung.js";
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("L05 · Büro : dates impossibles refusées", () => {
  it("eintragen 2026-02-31 et bearbeiten → 2026-13-05 refusés", async () => {
    await expect(bueroRepository.eintragen({ maId: "ma-l05", datum: "2026-02-31", stunden: 8, akteur: "Test A", clientRequestId: "l05a" })).rejects.toThrow(/Datum/);
    const e = await bueroRepository.eintragen({ maId: "ma-l05", datum: "2026-10-05", stunden: 8, akteur: "Test A", clientRequestId: "l05b" });
    await expect(bueroRepository.bearbeiten({ id: e.id, datum: "2026-13-05", grund: "x", akteur: "Test B", rolle: "lohn" })).rejects.toThrow(/Datum/);
  });
  it("un vrai jour passe (29.02 d'une année bissextile aussi)", () => {
    expect(bueroEchtesDatum("2028-02-29")).toBe(true);
    expect(bueroEchtesDatum("2026-02-29")).toBe(false);
    expect(bueroEchtesDatum("1.2.26")).toBe(false);
  });
});
describe("L07 · Klärung écartée : fermée aux questions et aux réponses", () => {
  it("fragen sur un cas verworfen est refusé", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "Ma Test", monat: "2026-10", grund: "unklar" }, "Test A");
    await lohnKlaerungRepository.fallVerwerfen(f.id, "doppelt", "Test A", "master");
    await expect(lohnKlaerungRepository.fragen(f.id, "Wie war das?", "Test A")).rejects.toThrow(/verworfen/);
  });
  it("antworten sur un cas verworfen (question partie avant) est refusé", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "Ma Test", monat: "2026-10", grund: "unklar" }, "Test A");
    await lohnKlaerungRepository.fragen(f.id, "Wie war das?", "Test A");
    await lohnKlaerungRepository.fallVerwerfen(f.id, "doppelt", "Test A", "master");
    await expect(lohnKlaerungRepository.antworten(f.id, "So war es.", "Test EL")).rejects.toThrow(/verworfen/);
  });
});
describe("L08 · pas de cas neuf dans un mois clos", () => {
  it("anlegen dans 2026-10 clos est refusé", async () => {
    await sSet("state:monatsabschluss", { "2026-10": { monat: "2026-10", status: "geschlossen" } });
    await expect(lohnKlaerungRepository.anlegen({ name: "Ma Test", monat: "2026-10", grund: "unklar" }, "Test A")).rejects.toThrow(/geschlossen/);
  });
});
