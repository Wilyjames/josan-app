// ============================================================
//  M1.r24 (11.11.2026) · lot 2 — lib/backup.js:784 / :873-875
//  (`sammleBackup` appelé par `backupHerunterladen`, sans `h3Notiz`).
//  « Backup herunterladen » pendant qu'UNE lecture tombe (503 sur
//  `state:projekte`) : `sGet` ne jette jamais, la clé entre dans le fichier
//  comme `null`, le fichier part comme « Vollbackup ». Restauré plus tard, ce
//  `null` REMET À VIDE le magasin (backup.js:1731) : les projets sont effacés.
//  Le fichier lui-même le promet (backup.js:791-793) : « UNE LECTURE TRONQUÉE
//  OU TOMBÉE ARRÊTE LA PHOTO ». H3 l'a fait pour le filet d'avant
//  restauration (`h3FotoSicher`), pas pour le fichier téléchargé.
//  JUSTE : ou bien la sauvegarde est refusée, ou bien sa restauration
//  n'efface pas le magasin qu'elle n'a pas pu lire. DONNÉES INVENTÉES.
//  Faux `window.storage` repris du banc h3-backup-filet-juge-a-la-lecture.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; }, async zurueckziehenAlle() {}, async meldungenVomTyp() { return []; } },
}));

import { MEM, setDemo, sGet, sSet, versionVergessen } from "../../storage.js";
import { sitzungWiederDa } from "../../sitzung-tot.js";
import { _leseFehlerVergessen } from "../../leseFehler.js";
import { backupHerunterladen, backupWiederherstellen, VOR_WIEDERHERSTELLUNG_KEY, dashboardsZuruecksetzen, adminProtokolleLoeschen, monatOeffnenSicherung, sammleBackupSicher, AUTO_RESET_BACKUP_KEY } from "../../backup.js";

let LAGER = new Map(); let KAPUTT = new Map(); let hatteWindow = false;
const WER = { rolle: "master", wer: "Person A" };

beforeEach(async () => {
  setDemo(false); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); KAPUTT = new Map();
  hatteWindow = typeof globalThis.window !== "undefined";
  if (!hatteWindow) globalThis.window = {};
  globalThis.window.storage = {
    async get(key) {
      if (KAPUTT.has(key)) throw Object.assign(new Error("Bank: " + key), { status: KAPUTT.get(key) });
      const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 };
    },
    async getPraefix(p) {
      return { zeilen: [...LAGER].filter(([k]) => k.startsWith(p) && LAGER.get(k) != null).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => ({ key, value })), abgeschnitten: false };
    },
    async set(key, json) { if (json == null || json === "null") LAGER.set(key, null); else LAGER.set(key, json); return { version: 2 }; },
  };
  for (const k of ["plan:index", VOR_WIEDERHERSTELLUNG_KEY]) await sGet(k, null);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "MA-1" }] });
  await sSet("plan:index", ["KW45"]);
  await sSet("plan:week:KW45", { tag: "KW45", monday: "2026-11-02", blocks: [] });
  await sSet("state:projekte", [{ id: "pr1", name: "P-PRJ-1" }, { id: "pr2", name: "P-PRJ-2" }]);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  if (globalThis.window) delete globalThis.window.storage;
  if (!hatteWindow) delete globalThis.window;
  setDemo(true); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
});

describe("M1.r24 lot 2 — « Backup herunterladen » pendant une lecture tombée", () => {
  it("le fichier n'efface pas, à la restauration, le magasin qu'il n'a pas pu lire", async () => {
    // la lecture de state:projekte tombe (503) pendant la photo
    delete MEM["state:projekte"]; versionVergessen("state:projekte"); KAPUTT.set("state:projekte", 503);
    let datei = null, abgelehnt = null;
    try { datei = await backupHerunterladen({ wer: WER.wer }); } catch (e) { abgelehnt = e; }
    KAPUTT.clear();                                   // le réseau est revenu
    if (abgelehnt) return;                            // sauvegarde refusée : c'est une des deux issues justes
    // le fichier est parti comme sauvegarde complète ; on le restaure
    await backupWiederherstellen(JSON.parse(JSON.stringify(datei)), WER);
    const danach = LAGER.get("state:projekte");
    expect(danach == null ? null : JSON.parse(danach), "state:projekte après la restauration du fichier").toEqual(
      [{ id: "pr1", name: "P-PRJ-1" }, { id: "pr2", name: "P-PRJ-2" }]);
  });

  // l-f12 (11.11.2026) — la même racine aux trois autres portes, et la sortie choisie : le REFUS, en allemand.
  const faellt = () => { delete MEM["state:projekte"]; versionVergessen("state:projekte"); KAPUTT.set("state:projekte", 503); };
  const PROJEKTE = [{ id: "pr1", name: "P-PRJ-1" }, { id: "pr2", name: "P-PRJ-2" }];
  const lager = (k) => { const v = LAGER.get(k); return v == null ? null : JSON.parse(v); };
  it("le téléchargement est refusé, et le dit", async () => {
    faellt();
    await expect(backupHerunterladen({ wer: WER.wer })).rejects.toThrow(/^Sicherung abgebrochen: Stand nicht vollständig lesbar \(state:projekte\)/);
  });
  it("remise à zéro des tableaux : refusée AVANT le premier vidage, aucune photo creuse n'est déposée", async () => {
    await sSet("state:msgs", [{ id: "n1", text: "Test" }]);
    faellt();
    await expect(dashboardsZuruecksetzen({ ...WER, grund: "Bank" })).rejects.toThrow(/^Zurücksetzen abgebrochen: Stand nicht vollständig lesbar \(state:projekte\)/);
    KAPUTT.clear();
    expect(lager("state:projekte")).toEqual(PROJEKTE);
    expect(lager("state:msgs"), "rien n'a été vidé").toEqual([{ id: "n1", text: "Test" }]);
    expect(lager(AUTO_RESET_BACKUP_KEY), "pas de photo creuse comme chemin de retour").toBe(null);
  });
  it("effacement des protocoles et filet d'avant « Monat öffnen » : refusés de même", async () => {
    faellt();
    await expect(adminProtokolleLoeschen({ ...WER, grund: "Bank" })).rejects.toThrow(/^Löschen abgebrochen: Stand nicht vollständig lesbar/);
    await expect(monatOeffnenSicherung({ monat: "2026-10", wer: WER.wer })).rejects.toThrow(/^Sicherung abgebrochen: Stand nicht vollständig lesbar/);
    await expect(sammleBackupSicher()).rejects.toThrow(/^Sicherung abgebrochen: Stand nicht vollständig lesbar/);
  });
  it("sans lecture tombée, rien ne change : le fichier part, complet", async () => {
    const datei = await backupHerunterladen({ wer: WER.wer });
    expect(datei.keys["state:projekte"]).toEqual(PROJEKTE);
    expect((await sammleBackupSicher()).keys["state:projekte"]).toEqual(PROJEKTE);
  });
});
