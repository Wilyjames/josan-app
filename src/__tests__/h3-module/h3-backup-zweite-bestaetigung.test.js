// ============================================================
//  H3 · AUDIT PROD (06.11.2026) — LA SECONDE CONFIRMATION EXISTE DANS LE
//  PRODUIT. Mineur de la relecture adverse : `ohneRueckweg: true` était livré,
//  mais aucun appelant ne pouvait le passer — une photo d'avant qui tombe
//  durablement fermait la restauration pour de bon. DiagnoseView passe
//  désormais par `wiederherstellenMitRueckfrage` : refus du filet → la
//  question « Kein Rückweg möglich — trotzdem überschreiben? » ; oui → la
//  restauration repart sans filet, la perte nommée ; non → rien n'est écrit.
//  Aucun serveur : un faux `window.storage`. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { sammleBackup, backupWiederherstellen, verlorenerRueckweg, VOR_WIEDERHERSTELLUNG_KEY } from "../../lib/backup.js";
import { wiederherstellenMitRueckfrage, OHNE_RUECKWEG_FRAGE } from "../../modules/diagnose/wiederherstellungRueckfrage.js";

let LAGER = new Map(); let VERWEIGERT = null; let GESCHRIEBEN = []; let hatteWindow = false;
beforeEach(async () => {
  setDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); VERWEIGERT = null; GESCHRIEBEN = [];
  hatteWindow = typeof globalThis.window !== "undefined";
  if (!hatteWindow) globalThis.window = {};
  globalThis.window.storage = {
    async get(key) { const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
    async getPraefix(p) { return { zeilen: [...LAGER].filter(([k]) => k.startsWith(p)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => ({ key, value })), abgeschnitten: false }; },
    async set(key, json) {
      if (VERWEIGERT && key.startsWith(VERWEIGERT)) { const e = new Error("Kollision (veraltet): " + key); e.kollision = true; throw e; }
      GESCHRIEBEN.push(key); if (json == null || json === "null") LAGER.delete(key); else LAGER.set(key, json); return { version: 2 };
    },
  };
  for (const k of ["plan:index", VOR_WIEDERHERSTELLUNG_KEY]) await sGet(k, null);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "P-MA-03 Andrei" }] });
  await sSet("plan:index", ["KW38"]);
  await sSet("plan:week:KW38", { tag: "KW38", monday: "2026-09-14", blocks: [] });
  await sSet("state:projekte", [{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
});
afterEach(() => {
  VERWEIGERT = null;
  if (globalThis.window) delete globalThis.window.storage;
  if (!hatteWindow) delete globalThis.window;
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

const photoAlt = async () => { const p = await sammleBackup(); p.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }]; return p; };
const lauf = (photo) => () => backupWiederherstellen(photo, { rolle: "master", wer: "le propriétaire" });
const ohne = (photo) => () => backupWiederherstellen(photo, { rolle: "master", wer: "le propriétaire", ohneRueckweg: true });

describe("H3 backup · la seconde confirmation", () => {
  it("① le filet tombe → la question de l'audit est posée ; OUI → la restauration passe sans filet, et la perte est nommée", async () => {
    const photo = await photoAlt();
    VERWEIGERT = "backup:vor_wiederherstellung";
    const fragen = []; const r = await wiederherstellenMitRueckfrage(lauf(photo), { ohne: ohne(photo), fragen: async (q) => { fragen.push(q); return true; } });
    expect(fragen.map((q) => q.titel)).toEqual([OHNE_RUECKWEG_FRAGE]);
    expect(fragen[0].gefahr, "une question de danger, avec le mot à frapper").toBe(true);
    expect(fragen[0].wort).toBeTruthy();
    expect(r && r.rueckwegVerloren).toBeTruthy();
    expect(JSON.parse(LAGER.get("state:projekte"))).toEqual([{ id: "pr0", name: "P-PRJ-ALT" }]);
    expect((await verlorenerRueckweg() || {}).wer).toBe("le propriétaire");
  });
  it("② NON → rien n'est écrit de la maison, aucune marque de perte", async () => {
    const photo = await photoAlt();
    VERWEIGERT = "backup:vor_wiederherstellung";
    GESCHRIEBEN = [];
    const r = await wiederherstellenMitRueckfrage(lauf(photo), { ohne: ohne(photo), fragen: async () => false });
    expect(r).toBe(null);
    expect(GESCHRIEBEN.filter((k) => !k.startsWith("backup:") && k !== "state:eventlog")).toEqual([]);
    expect(JSON.parse(LAGER.get("state:projekte"))).toEqual([{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
    expect(await verlorenerRueckweg()).toBe(null);
  });
  it("③ le filet se pose → aucune question, la restauration passe comme avant", async () => {
    let gefragt = 0;
    const r = await wiederherstellenMitRueckfrage(lauf(await photoAlt()), { ohne: () => { throw new Error("ohne ne doit pas partir"); }, fragen: async () => { gefragt++; return true; } });
    expect(gefragt).toBe(0);
    expect(r.rueckwegVerloren).toBe(null);
  });
  it("④ une AUTRE erreur remonte telle quelle, sans question", async () => {
    let gefragt = 0;
    const e = await wiederherstellenMitRueckfrage(async () => { throw new Error("Nur der Master darf wiederherstellen"); }, { fragen: async () => { gefragt++; return true; } }).then(() => null, (x) => x);
    expect(String(e && e.message)).toMatch(/Nur der Master/);
    expect(gefragt).toBe(0);
  });
  it("⑤ les DEUX appelants de DiagnoseView passent par la seconde confirmation", () => {
    const src = readFileSync(new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
    const aufrufe = src.split("\n").filter((l) => /backupWiederherstellen\(/.test(l) && !/^\s*(\/\/|\*)/.test(l) && !/import /.test(l));
    expect(aufrufe.length).toBe(2);
    expect(aufrufe.every((l) => l.includes("wiederherstellenMitRueckfrage(() => backupWiederherstellen(") && l.includes("ohne: () => backupWiederherstellen(") && l.includes("ohneRueckweg: true }) })"))).toBe(true);
  });
});
