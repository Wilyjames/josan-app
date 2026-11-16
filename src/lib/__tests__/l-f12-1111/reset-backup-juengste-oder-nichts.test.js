// ============================================================
//  l-f12 (11.11.2026) — « LETZTES RESET-BACKUP WIEDERHERSTELLEN » PRENAIT LA
//  MAUVAISE PHOTO QUAND LA LECTURE DE LA BONNE TOMBAIT.
//
//  La maison garde DEUX photos automatiques (remise à zéro des tableaux,
//  Werksreset) ; « la plus récente des deux fait foi » (`letztesResetBackup`).
//  Les deux se lisent ensemble, et une lecture tombée revient `null` — comme
//  une photo qui n'existe pas. Si la lecture de la plus RÉCENTE tombait, le
//  geste restaurait l'AUTRE, plus ancienne, sans un mot ; si les deux
//  tombaient, il disait « Keine automatische Sicherung vorhanden », ce qui
//  est faux. Le geste juge ses deux lectures et s'arrête avant d'écrire.
//  Faux `window.storage` repris du banc r24 (M1.r24) ; données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; }, async zurueckziehenAlle() {}, async meldungenVomTyp() { return []; } },
}));

import { MEM, setDemo, sGet, sSet, versionVergessen } from "../../storage.js";
import { sitzungWiederDa } from "../../sitzung-tot.js";
import { _leseFehlerVergessen } from "../../leseFehler.js";
import { letztesResetBackupWiederherstellen, AUTO_RESET_BACKUP_KEY, WERKSRESET_BACKUP_KEY, VOR_WIEDERHERSTELLUNG_KEY } from "../../backup.js";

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

describe("la photo automatique la plus récente fait foi — ou rien", () => {
  const lager = (k) => { const v = LAGER.get(k); return v == null ? null : JSON.parse(v); };
  const photo = (am, projekte) => ({ app: "josan-cockpit", typ: "backup", version: 2, erstelltAm: am, keys: { "state:projekte": projekte } });
  const ALT = [{ id: "alt", name: "P-PRJ-OKTOBER" }], JUNG = [{ id: "jung", name: "P-PRJ-NOVEMBER" }];
  const HEUTE = [{ id: "pr1", name: "P-PRJ-1" }, { id: "pr2", name: "P-PRJ-2" }];
  async function zweiPhotos() {
    await sSet(AUTO_RESET_BACKUP_KEY, photo("2026-10-01T08:00:00.000Z", ALT));
    await sSet(WERKSRESET_BACKUP_KEY, photo("2026-11-10T08:00:00.000Z", JUNG));
  }
  const faellt = (k) => { delete MEM[k]; versionVergessen(k); KAPUTT.set(k, 503); };

  it("la lecture de la plus récente tombe : refus nommé, l'ancienne n'est PAS restaurée à sa place", async () => {
    await zweiPhotos();
    faellt(WERKSRESET_BACKUP_KEY);
    await expect(letztesResetBackupWiederherstellen(WER))
      .rejects.toThrow(/^Wiederherstellung abgebrochen: Die automatische Sicherung war nicht lesbar \(backup:werksreset:latest\) — es wurde nichts zurückgespielt\./);
    KAPUTT.clear();
    expect(lager("state:projekte"), "rien n'a été écrit").toEqual(HEUTE);
  });
  it("les deux lectures tombent : refus, et pas « Keine automatische Sicherung vorhanden »", async () => {
    await zweiPhotos();
    faellt(WERKSRESET_BACKUP_KEY); faellt(AUTO_RESET_BACKUP_KEY);
    const m = await letztesResetBackupWiederherstellen(WER).then(() => "", (e) => String(e.message));
    expect(m).toMatch(/^Wiederherstellung abgebrochen: Die automatische Sicherung war nicht lesbar/);
    expect(m).not.toMatch(/Keine automatische Sicherung/);
  });
  it("lectures saines : la plus récente est restaurée, comme hier", async () => {
    await zweiPhotos();
    await letztesResetBackupWiederherstellen(WER);
    expect(lager("state:projekte")).toEqual(JUNG);
  });
  it("aucune photo, lectures saines : le message d'hier", async () => {
    await expect(letztesResetBackupWiederherstellen(WER)).rejects.toThrow(/^Keine automatische Sicherung vorhanden/);
  });
});
