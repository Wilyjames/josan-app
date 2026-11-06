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
describe("RELECTEUR tour 5 · le filet creux, formes neuves", () => {
  for (const status of [401, 503]) {
    it(`X1-${status} une SEMAINE tombe (${status}) pendant la photo, puis un écran la relit avec succès AVANT la fin de la photo : aucun retour ne doit effacer la semaine`, async () => {
      const photo = await photoAlt();
      tot("plan:week:KW39"); KAPUTT.set("plan:week:KW39", status);
      let gefallen = false, relu = false;
      HOOK = async (key) => {
        if (key === "plan:week:KW39" && KAPUTT.has(key)) { gefallen = true; return; }
        if (gefallen && !relu && key.startsWith("state:")) {
          relu = true; KAPUTT.clear(); HOOK = null;
          await sGet("plan:week:KW39", null);   // l'écran du planning relit (session revenue / réseau revenu)
        }
      };
      const r = await ergebnis(backupWiederherstellen(photo, WER));
      HOOK = null; KAPUTT.clear();
      let filetKW39 = null, nach = "non joué";
      if (!(r && r.verweigert)) {
        const filet = await vorWiederherstellungVoll();
        filetKW39 = Object.keys(filet.keys).includes("plan:week:KW39");
        await letzteWiederherstellungRueckgaengig({ wer: "Sarah Kim", grund: "Bank", rolle: "master" });
        nach = LAGER.get("plan:week:KW39");
      }
      MES(`X1-${status} MESURE · relu=${relu} | refus=${r && r.verweigert ? r.message : null} | filet porte KW39=${filetKW39} | après retour plan:week:KW39=${nach}`);
      expect(relu).toBe(true);
      expect(LAGER.get("plan:week:KW39"), "la semaine n'est pas effacée par le retour").not.toBe(null);
    });
  }
  it("X2 deux restaurations qui se chevauchent (double clic), 401 sur la photo de personne : aucun retour ne doit effacer foto:m1", async () => {
    const photo = await photoAlt();
    tot("foto:m1");
    let pB = null;
    HOOK = async (key) => {
      if (!pB && key === "plan:week:KW38") { HOOK = null; pB = ergebnis(backupWiederherstellen(photo, WER)); }
    };
    const rA = await ergebnis(backupWiederherstellen(photo, WER));
    const rB = await pB;
    KAPUTT.clear(); HOOK = null;
    const filet = await vorWiederherstellungVoll();
    const filetM1 = !!(filet && Object.keys(filet.keys).includes("foto:m1"));
    let nach = "non joué";
    if (!(rA && rA.verweigert) || !(rB && rB.verweigert)) {
      await letzteWiederherstellungRueckgaengig({ wer: "Sarah Kim", grund: "Bank", rolle: "master" });
      nach = LAGER.get("foto:m1");
    }
    MES(`X2 MESURE · A=${rA && rA.verweigert ? "refus" : "passe"} | B=${rB && rB.verweigert ? "refus" : "passe"} | filet porte foto:m1=${filetM1} | après retour foto:m1=${nach}`);
    expect(rA && rA.verweigert, "A refuse").toBe(true);
    expect(rB && rB.verweigert, "B refuse").toBe(true);
  });
  it("X4 401 sur la vignette d'un accès Disposition (foto:d:<email>) pendant la photo : refus nommé, aucun retour qui l'efface", async () => {
    await sSet("state:dispoprofiles", { "dispo.p@example.invalid": { name: "P-DISPO-01" } });
    await sSet("foto:d:dispo.p@example.invalid", { b64: "yyy" });
    const photo = await photoAlt();
    tot("foto:d:dispo.p@example.invalid");
    const r = await ergebnis(backupWiederherstellen(photo, WER));
    KAPUTT.clear();
    let nach = "non joué";
    if (!(r && r.verweigert)) { await letzteWiederherstellungRueckgaengig({ wer: "Sarah Kim", grund: "Bank", rolle: "master" }); nach = LAGER.get("foto:d:dispo.p@example.invalid"); }
    MES(`X4 MESURE · refus=${r && r.verweigert ? r.message : null} | après retour=${nach}`);
    expect(r && r.verweigert).toBe(true);
    expect(r.message).toContain("foto:d:dispo.p@example.invalid");
  });
  it("X3 témoin du chemin normal : sammleBackup sur maison saine (avec tranches) — la photo est la même qu'à la base", async () => {
    const p = await sammleBackup();
    const sans = { ...p, erstelltAm: "-" };
    MES("X3 PHOTO · " + JSON.stringify(sans));
    expect(Object.keys(p.keys)).toContain("state:eventlog_tag_2026-11-05");
  });
});
