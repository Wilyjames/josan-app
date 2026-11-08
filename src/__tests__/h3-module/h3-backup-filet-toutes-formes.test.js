// H3 · tour 4 de la relecture (06.11.2026) — LE FILET, TOUTES SES FORMES.
// (a) une maison SAINE dont le journal a des tranches de jour (lues par
//     préfixe, sans version) se restaure AVEC retour : le tour 3 la refusait ;
// (b) une lecture tombée sur une clé que la photo RETIRE (semaine, fil) arrête
//     la restauration, nommée, sans rien écrire : le retour l'aurait effacée.
// Aucun serveur.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet, versionVergessen } from "../../lib/storage.js";
import { sitzungWiederDa } from "../../lib/sitzung-tot.js";
import { sammleBackup, backupWiederherstellen, vorWiederherstellungVoll, vorWiederherstellungBackup,
  letzteWiederherstellungRueckgaengig, VOR_WIEDERHERSTELLUNG_KEY } from "../../lib/backup.js";

let LAGER = new Map(); let VERWEIGERT = null; let KAPUTT = new Set();
let GESCHRIEBEN = []; let hatteWindow = false; let KAPUTT_STATUS = 503;

beforeEach(async () => {
  setDemo(false); sitzungWiederDa(); KAPUTT_STATUS = 503;
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); VERWEIGERT = null; GESCHRIEBEN = []; KAPUTT = new Set();
  hatteWindow = typeof globalThis.window !== "undefined";
  if (!hatteWindow) globalThis.window = {};
  globalThis.window.storage = {
    async get(key) { if (KAPUTT.has(key)) throw Object.assign(new Error("Bank: " + key), { status: KAPUTT_STATUS }); const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
    async getPraefix(p) { return { zeilen: [...LAGER].filter(([k]) => k.startsWith(p) && LAGER.get(k) != null).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => ({ key, value })), abgeschnitten: false }; },
    async set(key, json) {
      if (VERWEIGERT && (typeof VERWEIGERT === "function" ? VERWEIGERT(key) : key.startsWith(VERWEIGERT))) { const e = new Error("Kollision: " + key); e.kollision = true; throw e; }
      GESCHRIEBEN.push(key); if (json == null || json === "null") LAGER.set(key, null); else LAGER.set(key, json); return { version: 2 };
    },
  };
  for (const k of ["plan:index", VOR_WIEDERHERSTELLUNG_KEY]) await sGet(k, null);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "P-MA-03 Andrei" }] });
  await sSet("plan:index", ["KW38", "KW39"]);
  await sSet("plan:week:KW38", { tag: "KW38", monday: "2026-09-14", blocks: [] });
  await sSet("plan:week:KW39", { tag: "KW39", monday: "2026-09-21", blocks: [{ name: "P-BST-FULDA" }] });
  await sSet("state:chatindex", ["b_2026-09-21_b0"]);
  await sSet("chat:konv:b_2026-09-21_b0", [{ von: "A", text: "Fil de la semaine 39" }]);
  await sSet("state:projekte", [{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
});
afterEach(() => {
  VERWEIGERT = null;
  if (globalThis.window) delete globalThis.window.storage;
  if (!hatteWindow) delete globalThis.window;
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});


const PHOTO_KEYS = (photo) => Object.keys(photo.keys);
async function photoAlt() { const p = await sammleBackup(); p.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }]; return p; }

describe("H3 tour 4 · le filet, toutes ses formes", () => {
  it("① maison saine avec une tranche du journal : la restauration passe, AVEC retour", async () => {
    LAGER.set("state:eventlog_tag_2026-11-05", JSON.stringify([{ id: "e1", ts: "2026-11-05T08:00:00.000Z" }]));
    const r = await backupWiederherstellen(await photoAlt(), { rolle: "master", wer: "Wilfrid Nya" });
    expect(r.rueckwegVerloren).toBe(null);
    const filet = await vorWiederherstellungVoll();
    expect(filet.keys["state:eventlog_tag_2026-11-05"]).toBeTruthy();
    expect(JSON.parse(LAGER.get("state:projekte"))).toEqual([{ id: "pr0", name: "P-PRJ-ALT" }]);
  });

  it("② la tranche du journal relue après un oubli de version (rechargement) : passe aussi", async () => {
    LAGER.set("state:eventlog_archiv_tag_2026-10-02", JSON.stringify([{ id: "a1", ts: "2026-10-02T08:00:00.000Z" }]));
    versionVergessen("state:eventlog_archiv_tag_2026-10-02");
    const r = await backupWiederherstellen(await photoAlt(), { rolle: "master", wer: "Wilfrid Nya" });
    expect(r.rueckwegVerloren).toBe(null);
  });

  for (const [nr, key, titel] of [["③", "plan:week:KW39", "une SEMAINE"], ["④", "chat:konv:b_2026-09-21_b0", "un FIL de chat"]]) {
    it(`${nr} ${titel} lue en échec pendant la photo d'avant : refus nommé, rien n'est écrit`, async () => {
      const photo = await photoAlt();
      delete MEM[key]; KAPUTT.add(key); GESCHRIEBEN = [];
      const e = await backupWiederherstellen(photo, { rolle: "master", wer: "Wilfrid Nya" }).then(() => null, (x) => x);
      KAPUTT.clear();
      expect(e && e.verweigert).toBe(true);
      expect(e.message).toContain(key);
      expect(e.message).toMatch(/Es wurde nichts überschrieben/);
      expect(GESCHRIEBEN.filter((k) => PHOTO_KEYS(photo).includes(k))).toEqual([]);
      expect(JSON.parse(LAGER.get("state:projekte"))).toEqual([{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
      expect(LAGER.get(key)).not.toBe(null);
    });
  }

  it("⑤ session morte (401) sur une clé de la photo : refus, rien n'est écrit", async () => {
    const photo = await photoAlt();
    delete MEM["app:ui"]; versionVergessen("app:ui"); KAPUTT_STATUS = 401; KAPUTT.add("app:ui"); GESCHRIEBEN = [];
    const e = await backupWiederherstellen(photo, { rolle: "master", wer: "Wilfrid Nya" }).then(() => null, (x) => x);
    KAPUTT.clear();
    expect(e && e.verweigert).toBe(true);
    expect(GESCHRIEBEN.filter((k) => PHOTO_KEYS(photo).includes(k))).toEqual([]);
  });
});
