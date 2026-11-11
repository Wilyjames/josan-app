// ============================================================
//  M1.r24 (11.11.2026) · lot 2 — lib/backup.js:1720-1723 et :1736
//  (`backupWiederherstellen`, `neuerIndex` / `wegfallende`).
//  Une photo PARTIELLE (elle ne porte pas `plan:index` : un seul magasin
//  rendu, « une restauration partielle voulue reste le droit de
//  l'administrateur », backup.js:1545-1546) : `neuerIndex` vaut alors `[]`,
//  TOUTES les semaines d'aujourd'hui passent pour « nées après la photo » et
//  sont mises à null — alors que `plan:index`, lui, n'est pas réécrit (:1764)
//  et continue de les nommer. Le plan entier est effacé par un fichier qui ne
//  parlait pas du plan. La même règle est écrite pour les blobs (:1797-1799) :
//  « une famille dont la photo ne porte PAS l'index n'est pas touchée ».
//  JUSTE : sans `plan:index` dans la photo, aucune semaine n'est touchée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; }, async zurueckziehenAlle() {}, async meldungenVomTyp() { return []; } },
}));

import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { backupWiederherstellen, backupPruefen, BACKUP_VERSION } from "../../lib/backup.js";

beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
  await sSet("plan:index", ["KW44", "KW45"]);
  await sSet("plan:week:KW44", { tag: "KW44", monday: "2026-10-26", blocks: [{ name: "P-BST-1" }] });
  await sSet("plan:week:KW45", { tag: "KW45", monday: "2026-11-02", blocks: [{ name: "P-BST-2" }] });
  await sSet("state:projekte", [{ id: "pr-neu", name: "P-PRJ-NEU" }]);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("M1.r24 lot 2 — restauration d'une photo partielle (sans plan:index)", () => {
  it("les semaines du plan restent, l'index ne nomme aucune semaine morte", async () => {
    const teilfoto = { app: "josan-cockpit", typ: "backup", version: BACKUP_VERSION, welt: "demo",
      erstelltAm: "2026-11-01T08:00:00.000Z",
      keys: { "state:projekte": [{ id: "pr-alt", name: "P-PRJ-ALT" }] } };
    expect(backupPruefen(teilfoto, { leerVerbieten: true })).toBeNull();   // la porte l'accepte
    await backupWiederherstellen(teilfoto, { rolle: "master", wer: "Person A" });
    expect(await sGet("state:projekte", null)).toEqual([{ id: "pr-alt", name: "P-PRJ-ALT" }]);   // le magasin de la photo est rendu
    const index = await sGet("plan:index", null);
    expect(index).toEqual(["KW44", "KW45"]);                                // l'index n'était pas dans la photo : inchangé
    for (const tag of index) expect(await sGet("plan:week:" + tag, null), "plan:week:" + tag).not.toBeNull();
  });
});
