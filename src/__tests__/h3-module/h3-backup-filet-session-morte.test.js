// ============================================================
//  H3 · tour 5 de la relecture (06.11.2026) — LE FILET CREUX PAR LA SESSION
//  MORTE. Un 401 pendant la photo d'avant ne pose PAS de Lesefehler
//  (storage.js:491) ; le drapeau de session retombe à la lecture réussie
//  suivante (`sitzungWiederDa`) ; et la clé dont la lecture n'a rien rendu
//  (semaine, fil, fichier, photo de personne) SORT de la photo, donc de
//  `filet.keys`. Le tour 4 ne voyait pas ce trou : le filet se posait creux et
//  le retour EFFAÇAIT la semaine. Le relecteur l'a mesuré (V1/V1bis) ; ce banc
//  rejoue ses cas.
//  Correctif : chaque clé que `sammleBackup` TENTE de lire est notée ; chacune
//  (hors tranches du journal, lues par préfixe et sans version) doit avoir été
//  lue au serveur (`frischGelesen` : le 401 n'en pose pas). Et seul un
//  Lesefehler sur une clé TENTÉE refuse : une lecture de fond tombée sur une
//  clé hors sauvegarde ne ment plus sur la cause.
//  Aucun serveur : faux `window.storage` (mode équipe). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet, versionVergessen } from "../../lib/storage.js";
import { sitzungWiederDa } from "../../lib/sitzung-tot.js";
import { _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { sammleBackup, backupWiederherstellen, vorWiederherstellungVoll,
  letzteWiederherstellungRueckgaengig, VOR_WIEDERHERSTELLUNG_KEY } from "../../lib/backup.js";

let LAGER = new Map(); let KAPUTT = new Map(); let GESCHRIEBEN = []; let hatteWindow = false;
const WER = { rolle: "master", wer: "Sarah Kim" };

beforeEach(async () => {
  setDemo(false); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); GESCHRIEBEN = []; KAPUTT = new Map();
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

describe("H3 backup · tour 5 — un 401 pendant la photo d'avant ne laisse jamais un filet creux", () => {
  it("① 401 sur une SEMAINE : refus nommé, rien n'est écrit, la semaine reste", async () => {
    const photo = await photoAlt();
    tot("plan:week:KW39");
    const e = await ergebnis(backupWiederherstellen(photo, WER));
    KAPUTT.clear();
    expect(e && e.verweigert, "le refus est nommé").toBe(true);
    expect(e.message).toContain("plan:week:KW39");
    expect(e.message).toContain("Es wurde nichts überschrieben");
    expect(geschriebenAusFoto(photo)).toEqual([]);
    expect(JSON.parse(LAGER.get("plan:week:KW39")).blocks).toEqual([{ name: "P-BST-FULDA" }]);
  });
  it("① bis : même panne — aucun retour n'efface la semaine (le cas mesuré par le relecteur)", async () => {
    const photo = await photoAlt();
    tot("plan:week:KW39");
    const r = await ergebnis(backupWiederherstellen(photo, WER));
    KAPUTT.clear();
    if (!(r && r.verweigert)) {
      await letzteWiederherstellungRueckgaengig({ wer: "Sarah Kim", grund: "Bank", rolle: "master" });
    }
    expect(LAGER.get("plan:week:KW39"), "la semaine n'est pas effacée").not.toBe(null);
  });
  it("② 401 sur un FIL de chat : refus nommé", async () => {
    const photo = await photoAlt();
    tot("chat:konv:b_2026-09-21_b0");
    const e = await ergebnis(backupWiederherstellen(photo, WER));
    KAPUTT.clear();
    expect(e && e.verweigert).toBe(true);
    expect(e.message).toContain("chat:konv:b_2026-09-21_b0");
    expect(geschriebenAusFoto(photo)).toEqual([]);
  });
  it("③ 401 sur un FICHIER et sur une PHOTO de personne : refus nommé", async () => {
    const photo = await photoAlt();
    tot("file:f1"); tot("foto:m1");
    const e = await ergebnis(backupWiederherstellen(photo, WER));
    KAPUTT.clear();
    expect(e && e.verweigert).toBe(true);
    expect(e.message).toContain("file:f1");
    expect(e.message).toContain("foto:m1");
  });
  it("④ session déjà signalée morte avant la photo, puis 401 sur une semaine : refus", async () => {
    const photo = await photoAlt();
    KAPUTT.set("state:nichts", 401); await sGet("state:nichts", null);
    tot("plan:week:KW39");
    const e = await ergebnis(backupWiederherstellen(photo, WER));
    KAPUTT.clear();
    expect(e && e.verweigert).toBe(true);
    expect(e.message).toContain("plan:week:KW39");
  });
  it("⑤ une lecture de fond tombée PENDANT la photo, sur une clé hors sauvegarde : la restauration passe, avec retour", async () => {
    const photo = await photoAlt();
    KAPUTT.set("state:irgendein_schirm", 503);
    const res = await ergebnis(Promise.all([
      backupWiederherstellen(photo, WER),
      (async () => { await Promise.resolve(); await sGet("state:irgendein_schirm", null); })(),
    ]));
    KAPUTT.clear();
    const r = Array.isArray(res) ? res[0] : res;
    expect(r && r.verweigert, "une clé hors de la photo ne refuse rien").not.toBe(true);
    expect(r && r.rueckwegVerloren ? r.rueckwegVerloren : null).toBe(null);
    const filet = await vorWiederherstellungVoll();
    expect(Object.keys(filet.keys)).toContain("plan:week:KW39");
  });
  it("⑥ témoin : maison saine, semaine supprimée par un autre poste (absente au serveur) — le filet se pose, sans refus", async () => {
    const photo = await photoAlt();
    LAGER.set("plan:week:KW39", null); delete MEM["plan:week:KW39"];
    const r = await ergebnis(backupWiederherstellen(photo, WER));
    expect(r && r.verweigert, "une absence lue au serveur n'est pas une lecture tombée").not.toBe(true);
    const filet = await vorWiederherstellungVoll();
    expect(filet.keys["plan:index"]).toEqual(["KW38"]);
    expect(Object.keys(filet.keys).some((k) => k.startsWith("state:eventlog_tag_"))).toBe(true);
  });
});
