// ============================================================
//  r35 · 27.10.2026 — UNE PART N'ÉCRASE JAMAIS LA VALEUR ENTIÈRE.
//  Koordination (Entscheid 2) : une sauvegarde prise par un compte qui ne lit
//  une clé qu'en projection (Dispo sans menu, Mitarbeiter, QM-Akte) la marque
//  `projiziert` ; la restauration la saute, et le dit (clé + raison).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sSet, sGet } from "../storage.js";
import { sammleBackup, backupWiederherstellen, BACKUP_VERSION } from "../backup.js";

const VOLL = { maDokumente: [{ id: "d1" }, { id: "d2" }], urlaubKonto: { "ma-2": { anspruch: 24 } }, kostenPositionen: [{ id: "k1" }] };
const PART = { maDokumente: [{ id: "d1" }, { id: "d2" }] };

describe("r35 · la sauvegarde d'une projection", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
  afterEach(() => { try { delete globalThis.window.storage; } catch { /* hors navigateur */ } });

  it("la photo nomme les clés lues en part", async () => {
    globalThis.window = globalThis.window || {};
    window.storage = { alsTeilGelesen: (k) => k === "state:verwaltung" };
    await sSet("state:verwaltung", PART);
    await sSet("state:notation", { stellungnahmen: [] });
    const bk = await sammleBackup();
    expect(bk.projiziert).toEqual(["state:verwaltung"]);
  });

  it("la restauration saute la part, dit laquelle et pourquoi — la valeur entière reste", async () => {
    await sSet("state:verwaltung", VOLL);
    await sSet("state:notation", { stellungnahmen: [{ id: "neu" }] });
    const bk = { app: "josan-cockpit", typ: "backup", version: BACKUP_VERSION, welt: "demo", erstelltAm: new Date().toISOString(),
      projiziert: ["state:verwaltung"], keys: { "state:verwaltung": PART, "state:notation": { stellungnahmen: [] } } };
    const r = await backupWiederherstellen(bk, { rolle: "master" });
    expect(await sGet("state:verwaltung", null)).toEqual(VOLL);
    expect(await sGet("state:notation", null)).toEqual({ stellungnahmen: [] });
    expect(r.uebersprungen).toEqual([{ key: "state:verwaltung", grund: expect.stringMatching(/Projektion/) }]);
  });
});
