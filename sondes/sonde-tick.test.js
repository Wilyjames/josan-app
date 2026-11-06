import { appendFileSync } from "node:fs";
const MES = (...a) => { try { appendFileSync(process.env.REL5_LOG || "/dev/null", a.map(String).join(" ") + "\n"); } catch { /* */ } };
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet, versionVergessen } from "../../lib/storage.js";
import { sitzungWiederDa } from "../../lib/sitzung-tot.js";
import { _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { sammleBackup, backupWiederherstellen, vorWiederherstellungVoll,
  letzteWiederherstellungRueckgaengig, VOR_WIEDERHERSTELLUNG_KEY } from "../../lib/backup.js";

let HOOK = null;
let LAGER = new Map(); let KAPUTT = new Map(); let GESCHRIEBEN = []; let hatteWindow = false;
const WER = { rolle: "master", wer: "Sarah Kim" };

beforeEach(async () => {
  HOOK = null;
  setDemo(false); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); GESCHRIEBEN = []; KAPUTT = new Map();
  hatteWindow = typeof globalThis.window !== "undefined";
  if (!hatteWindow) globalThis.window = {};
  globalThis.window.storage = {
    async get(key) {
      if (HOOK) await HOOK(key);
      if (KAPUTT.has(key)) throw Object.assign(new Error("Bank: " + key), { status: KAPUTT.get(key) });
      const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 };
    },
    async getPraefix(p) {
      return { zeilen: [...LAGER].filter(([k]) => k.startsWith(p) && LAGER.get(k) != null).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => ({ key, value })), abgeschnitten: false };
    },
    async set(key, json) { GESCHRIEBEN.push(key); if (json == null || json === "null") LAGER.set(key, null); else LAGER.set(key, json); return { version: 2 }; },
  };
  for (const k of ["plan:index", VOR_WIEDERHERSTELLUNG_KEY]) await sGet(k, null);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "P-MA-03" }] });
  await sSet("plan:index", ["KW38", "KW39"]);
  await sSet("plan:week:KW38", { tag: "KW38", monday: "2026-09-14", blocks: [] });
  await sSet("plan:week:KW39", { tag: "KW39", monday: "2026-09-21", blocks: [{ name: "P-BST-FULDA" }] });
  await sSet("state:chatindex", ["b_2026-09-21_b0"]);
  await sSet("chat:konv:b_2026-09-21_b0", [{ von: "A", text: "Fil de la semaine 39" }]);
  await sSet("state:fileindex", ["f1"]);
  await sSet("file:f1", { name: "Angebot.pdf" });
  await sSet("foto:m1", { b64: "xxx" });
  await sSet("state:projekte", [{ id: "pr1", name: "P-PRJ-KASSEL-OST" }]);
  LAGER.set("state:eventlog_tag_2026-11-05", JSON.stringify([{ id: "e1", ts: "2026-11-05T08:00:00.000Z" }]));
  LAGER.set("state:eventlog_archiv_tag_2026-10-02", JSON.stringify([{ id: "a1", ts: "2026-10-02T08:00:00.000Z" }]));
});
afterEach(() => {
  if (globalThis.window) delete globalThis.window.storage;
  if (!hatteWindow) delete globalThis.window;
  setDemo(true); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
});

async function photoAlt() { const p = await sammleBackup(); p.keys["state:projekte"] = [{ id: "pr0", name: "P-PRJ-ALT" }]; return p; }
const ergebnis = (p) => p.then((x) => x, (x) => x);
const geschriebenAusFoto = (photo) => GESCHRIEBEN.filter((k) => Object.keys(photo.keys).includes(k));
function tot(key) { delete MEM[key]; versionVergessen(key); KAPUTT.set(key, 401); GESCHRIEBEN = []; }

// Banc du RELECTEUR (tour 5). Variantes neuves.
// SONDE C-t6 · même tick : la lecture de la photo TOMBE et la lecture d'un écran RÉUSSIT sur la même réponse réseau.
describe("SONDE C-t6 · course dans le même tick", () => {
  for (const status of [401, 503]) for (const ordre of ["photo-dabord", "ecran-dabord"]) {
    it(`T-${status}-${ordre} : aucun retour ne doit effacer la semaine`, async () => {
      const photo = await photoAlt(); tot("plan:week:KW39"); KAPUTT.clear();
      const vorher = LAGER.get("plan:week:KW39");
      let lacher; const porte = new Promise((r) => { lacher = r; });
      let n = 0; let ecran = null;
      const orig = globalThis.window.storage.get;
      globalThis.window.storage.get = async function (key, ...a) {
        if (key === "plan:week:KW39" && n < 2) {
          const moi = n++;
          if (moi === 0) {
            // la photo : on lance l'écran, puis les deux attendent la même réponse
            ecran = sGet("plan:week:KW39", null);
            setTimeout(lacher, 5);
            await porte;
            if (ordre === "ecran-dabord") { await null; await null; await null; }
            throw Object.assign(new Error("Bank"), { status });
          }
          await porte;
          if (ordre === "photo-dabord") { await null; }
          const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 };
        }
        return orig.call(this, key, ...a);
      };
      GESCHRIEBEN = [];
      const r = await ergebnis(backupWiederherstellen(photo, WER));
      await ecran;
      const refus = r && r.verweigert ? r.message : null;
      globalThis.window.storage.get = orig;
      let apres = "non joué";
      if (!refus) { await ergebnis(letzteWiederherstellungRueckgaengig({ wer: "Sarah Kim", grund: "Bank", rolle: "master" })); apres = LAGER.get("plan:week:KW39"); }
      MES(`T-${status}-${ordre} · n=${n} | refus=${refus && refus.slice(-90)} | après retour KW39=${apres === vorher ? "intacte" : apres}`);
      expect(refus || apres === vorher).toBeTruthy();
    });
  }
});
