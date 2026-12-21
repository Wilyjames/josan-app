// ============================================================
//  22.11.2026 · M8 nuit, lot « h3-fg-ecrasement » (audit E2 n°700, volet mince) — LE REFUS « SANS FILET »
//  DE backupWiederherstellen LAISSE SA LIGNE DE VERLAUF, sous la clé AUS
//  `fahrgemeinschaft:keine_schreibung_ohne_lesung_1122`.
//  La fonction existait : `backupAbgelehnt` (lib/backup.js), action `backup_wiederherstellung_abgelehnt`
//  déjà nommée au Verlauf (modules/verlauf/aktionen.js). AUS = aujourd'hui : le refus ne laisse aucune ligne.
//  AN = une ligne, avant toute écriture ; aucune clé de la maison n'est écrite. Faux window.storage (harnais
//  de src/__tests__/h3-module/h3-backup-ohne-filet-keine-wiederherstellung.test.js). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { sammleBackup, backupWiederherstellen, VOR_WIEDERHERSTELLUNG_KEY, WIEDERHERSTELLUNG_OHNE_RUECKWEG } from "../../lib/backup.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const K = "fahrgemeinschaft:keine_schreibung_ohne_lesung_1122";
let LAGER = new Map(); let VERWEIGERT = null; let GESCHRIEBEN = []; let hatteWindow = false;

beforeEach(async () => {
  setDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); VERWEIGERT = null; GESCHRIEBEN = [];
  _readFromFuerBank({});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  hatteWindow = typeof globalThis.window !== "undefined";
  if (!hatteWindow) globalThis.window = {};
  globalThis.window.storage = {
    async get(key) { const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
    async getPraefix(p) { return { zeilen: [...LAGER].filter(([k]) => k.startsWith(p)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => ({ key, value })), abgeschnitten: false }; },
    async set(key, json) {
      if (VERWEIGERT && key === VERWEIGERT) { const e = new Error("Kollision (veraltet): " + key); e.kollision = true; throw e; }
      GESCHRIEBEN.push(key); LAGER.set(key, json); return { version: 2 };
    },
  };
  for (const k of ["plan:index", VOR_WIEDERHERSTELLUNG_KEY]) await sGet(k, null);
  await sSet("plan:index", ["KW38"]);
  await sSet("plan:week:KW38", { tag: "KW38", monday: "2026-09-14", blocks: [] });
  await sSet("state:projekte", [{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
});
afterEach(() => {
  if (globalThis.window) delete globalThis.window.storage;
  if (!hatteWindow) delete globalThis.window;
  setDemo(true); _readFromFuerBank(null); vi.restoreAllMocks();
  for (const k of Object.keys(MEM)) delete MEM[k];
});

// les morceaux du filet (backup:…) et le journal mis à part : les clés de la maison
const maison = (k) => !k.startsWith("backup:") && !k.startsWith("state:eventlog");
const ablehnungen = () => [...LAGER].filter(([k]) => k.startsWith("state:eventlog"))
  .flatMap(([, v]) => { try { const x = JSON.parse(v); return Array.isArray(x) ? x : []; } catch { return []; } })
  .filter((e) => e && e.aktion === "backup_wiederherstellung_abgelehnt");

async function refus() {
  const photo = await sammleBackup();
  photo.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }];
  VERWEIGERT = VOR_WIEDERHERSTELLUNG_KEY;
  GESCHRIEBEN = [];
  const e = await backupWiederherstellen(photo, { rolle: "master", wer: "Proprietaire" }).then(() => null, (x) => x);
  await new Promise((r) => setTimeout(r, 50));
  return { e, photo };
}

describe("refus sans filet — la ligne de Verlauf", () => {
  for (const wert of [undefined, "aus", "ein"]) {
    it(`AUS (read_from=${String(wert)}) : refus, aucune ligne, aucune clé de la maison — comme sur 1b24`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [K]: wert });
      const { e } = await refus();
      expect(String(e && e.message)).toContain(WIEDERHERSTELLUNG_OHNE_RUECKWEG);
      expect(ablehnungen()).toEqual([]);
      expect(GESCHRIEBEN.filter((k) => k.startsWith("state:eventlog")), "aucune écriture du journal").toEqual([]);
      expect(GESCHRIEBEN.filter(maison), "rien de la maison").toEqual([]);
    });
  }
  it("AN : refus, UNE ligne backup_wiederherstellung_abgelehnt (motif exact, photo décrite), aucune clé de la maison", async () => {
    _readFromFuerBank({ [K]: "an" });
    const { e } = await refus();
    expect(e && e.verweigert).toBe(true);
    const l = ablehnungen();
    expect(l.length).toBe(1);
    expect(l[0].domaene).toBe("system");
    expect(String(l[0].grund)).toBe(e.message);
    expect(l[0].details && l[0].details.gewicht).toBeGreaterThan(0);
    expect(GESCHRIEBEN.filter(maison), "rien de la maison").toEqual([]);
    expect(JSON.parse(LAGER.get("state:projekte"))).toEqual([{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
  });
  it("AN, témoin : la seconde confirmation (`ohneRueckweg`) passe sans ligne de refus", async () => {
    _readFromFuerBank({ [K]: "an" });
    const photo = await sammleBackup();
    VERWEIGERT = VOR_WIEDERHERSTELLUNG_KEY;
    const r = await backupWiederherstellen(photo, { rolle: "master", wer: "Proprietaire", ohneRueckweg: true });
    expect(r.geschrieben).toBeGreaterThan(0);
    expect(ablehnungen()).toEqual([]);
  });
});
