import { describe, it, expect, beforeEach } from "vitest";
import { setDemo, MEM, sSet, sGet } from "../storage.js";
import { sammleBackup, backupPruefen, backupWiederherstellen, backupDateiname, BACKUP_VERSION } from "../backup.js";

describe("backup KV", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("sammleBackup ramasse index + semaines + sidecars non vides", async () => {
    await sSet("plan:index", ["kw01"]);
    await sSet("plan:week:kw01", { tag: "kw01", blocks: [] });
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "a" }] });
    await sSet("state:antraege", [{ id: "x" }]);
    const bk = await sammleBackup();
    expect(bk.app).toBe("josan-cockpit");
    expect(bk.version).toBe(BACKUP_VERSION);
    expect(bk.wochen).toBe(1);
    expect(bk.keys["plan:week:kw01"]).toEqual({ tag: "kw01", blocks: [] });
    expect(bk.keys["state:antraege"]).toEqual([{ id: "x" }]);
    // Une clé vide reste présente mais à null (schluessel ne compte que les non-vides).
    expect(bk.schluessel).toBeGreaterThanOrEqual(4);
  });

  it("backupPruefen rejette les fichiers étrangers", () => {
    expect(backupPruefen(null)).toBeTruthy();
    expect(backupPruefen({ app: "autre" })).toBeTruthy();
    expect(backupPruefen({ app: "josan-cockpit", typ: "backup", keys: {} })).toBeNull();
  });

  it("round-trip : wiederherstellen réinjecte tout", async () => {
    await sSet("plan:index", ["kw07"]);
    await sSet("plan:week:kw07", { tag: "kw07" });
    await sSet("state:notation", { bewertungEreignisse: [1] });
    const bk = await sammleBackup();
    for (const k of Object.keys(MEM)) delete MEM[k]; // vide tout
    const r = await backupWiederherstellen(bk);
    expect(r.wochen).toBe(1);
    expect(await sGet("plan:index", null)).toEqual(["kw07"]);
    expect(await sGet("plan:week:kw07", null)).toEqual({ tag: "kw07" });
    expect(await sGet("state:notation", null)).toEqual({ bewertungEreignisse: [1] });
  });

  it("backupDateiname horodaté et .json", () => {
    expect(backupDateiname("2026-07-19T08:05:00")).toMatch(/^josan-backup_2026-07-19_\d{4}\.json$/);
  });
});
