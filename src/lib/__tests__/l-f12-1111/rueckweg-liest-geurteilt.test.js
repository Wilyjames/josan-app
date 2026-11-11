// ============================================================
//  l-f12 (11.11.2026) — LE RETOUR ARRIÈRE LISAIT SON FILET SANS JUGER LA LECTURE.
//
//  « Letzte Wiederherstellung rückgängig » relit le filet morceau par morceau
//  (`vorWiederherstellungVoll`). Un morceau dont la lecture TOMBE (503, hors
//  ligne) revenait `null` — exactement ce qu'un morceau VIDE porte : le
//  retour remettait alors ce magasin à vide, au lieu de le rendre. Même
//  racine que R24-01 (M1.r24), côté retour. La lecture du filet est jugée :
//  un morceau non lu arrête le retour AVANT la première écriture.
//  Faux `window.storage` repris du banc r24 (M1.r24) ; données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; }, async zurueckziehenAlle() {}, async meldungenVomTyp() { return []; } },
}));

import { MEM, setDemo, sGet, sSet, versionVergessen } from "../../storage.js";
import { sitzungWiederDa } from "../../sitzung-tot.js";
import { _leseFehlerVergessen } from "../../leseFehler.js";
import { sammleBackup, backupWiederherstellen, letzteWiederherstellungRueckgaengig, vorWiederherstellungVoll, VOR_WIEDERHERSTELLUNG_KEY } from "../../backup.js";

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

describe("le retour arrière ne vide pas le magasin dont il n'a pas pu relire le morceau", () => {
  const PROJEKTE = [{ id: "pr1", name: "P-PRJ-1" }, { id: "pr2", name: "P-PRJ-2" }];
  const lager = (k) => { const v = LAGER.get(k); return v == null ? null : JSON.parse(v); };
  async function restauriert() {
    const photo = JSON.parse(JSON.stringify(await sammleBackup()));
    photo.keys["state:projekte"] = [{ id: "alt", name: "P-PRJ-ALT" }];
    await backupWiederherstellen(photo, WER);                 // le filet porte PROJEKTE
    expect(lager("state:projekte")).toEqual([{ id: "alt", name: "P-PRJ-ALT" }]);
    const kopf = lager(VOR_WIEDERHERSTELLUNG_KEY);
    return [...LAGER.keys()].find((k) => k.startsWith("backup:vor_wiederherstellung:g:" + kopf.gen + ":") && k.endsWith(":state:projekte"));
  }
  it("un morceau du filet dont la lecture tombe : le retour est refusé, rien n'est écrit", async () => {
    const teil = await restauriert();
    expect(teil, "le morceau existe").toBeTruthy();
    delete MEM[teil]; versionVergessen(teil); KAPUTT.set(teil, 503);
    await expect(letzteWiederherstellungRueckgaengig({ ...WER, grund: "Bank" }))
      .rejects.toThrow(/^Stand vor der Wiederherstellung nicht vollständig lesbar \(state:projekte\)/);
    KAPUTT.clear();
    expect(lager("state:projekte"), "le magasin n'a pas été vidé").toEqual([{ id: "alt", name: "P-PRJ-ALT" }]);
    await expect(vorWiederherstellungVoll()).resolves.toBeTruthy();
  });
  it("lecture saine : le retour rend l'état d'avant, comme hier", async () => {
    await restauriert();
    await letzteWiederherstellungRueckgaengig({ ...WER, grund: "Bank" });
    expect(lager("state:projekte")).toEqual(PROJEKTE);
  });
});
