// ============================================================
//  H3 · tour 6 de la relecture (06.11.2026) — LE FILET JUGÉ AU MOMENT DE LA
//  LECTURE. Au tour 5, `h3FotoSicher` jugeait `frischGelesen(k)` À LA FIN de
//  la photo. Une clé tombée (401 / 503) puis relue avec succès par un AUTRE
//  lecteur avant la fin de la photo (écran du planning, Echtzeit, session ou
//  réseau revenus) retrouvait sa version : rien ne refusait, la clé était
//  déjà SORTIE de la photo (ou y portait `null`), le filet se posait creux et
//  le retour l'EFFAÇAIT (relecteur t5, X1-401 / X1-503 ; préexistant).
//  Correctif : chaque lecture de `sammleBackup` note son ISSUE juste après le
//  `sGet`, sur la même ligne ; les notes vivent dans un objet PAR APPEL (X2 :
//  deux photos qui se chevauchent ne se volent plus leurs notes).
//  Cas : la course pour chaque famille de clés lue par la photo (semaine,
//  magasin d'état, fil, fichier, photo de personne) ; X2 ; X4 (vignette
//  Disposition, la note de backup.js:838) ; X3 témoin du chemin normal.
//  Aucun serveur : faux `window.storage` (mode équipe). Données inventées.
//  Banc d'origine : relecteur du tour 5 (rel5-backup.test.js).
// ============================================================
import { appendFileSync } from "node:fs";
const MES = (...a) => { try { appendFileSync(process.env.H3_LOG || "/dev/null", a.map(String).join(" ") + "\n"); } catch { /* vitest avale console.log */ } };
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
      const panne = KAPUTT.has(key) ? KAPUTT.get(key) : null;   // l-f12 (11.11) : la panne se décide AU DÉPART de la lecture — la photo lit par vagues, une lecture partie pendant la panne tombe même si la panne cesse pendant son vol (sans quoi ce scénario ne ferait plus tomber aucune lecture)
      if (HOOK) await HOOK(key);
      if (panne != null) throw Object.assign(new Error("Bank: " + key), { status: panne });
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
  await sSet("app:ui", { thema: "hell" });   // une préférence d'affichage à garder (cas « ui »)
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
// (F22b : l'aide `geschriebenAusFoto`, jamais lue, est retirée — les cas lisent GESCHRIEBEN eux-mêmes)
function tot(key) { delete MEM[key]; versionVergessen(key, false); KAPUTT.set(key, 401); GESCHRIEBEN = []; }

describe("H3 tour 6 · le filet jugé au moment de la lecture", () => {
  const FAMILLES = [
    ["index", "plan:index"],            // relecteur t6 Y2 : l'index tombé, aucune semaine n'est lue (backup.js:753)
    ["stammdaten", "app:stammdaten"],   // relecteur t6 Y3 : aucune photo de personne n'est lue (backup.js:755)
    ["ui", "app:ui"],                   // backup.js:756
    ["semaine", "plan:week:KW39"],
    ["magasin", "state:projekte"],
    ["fil", "chat:konv:b_2026-09-21_b0"],
    ["fichier", "file:f1"],
    ["photo", "foto:m1"],
  ];
  for (const [fam, KEY] of FAMILLES) for (const status of [401, 503]) {
    it(`X1-${status} ${fam} (${KEY}) tombe pendant la photo, puis un écran la relit avec succès AVANT la fin de la photo : refus nommé, aucun retour ne l'efface`, async () => {
      await sSet("state:dispoprofiles", { "dispo.p@example.invalid": { name: "P-DISPO-01" } });   // une lecture vient APRÈS chaque famille (la vignette)
      const photo = await photoAlt();
      const avant = LAGER.get(KEY);
      tot(KEY); KAPUTT.set(KEY, status);
      let gefallen = false, relu = false;
      HOOK = async (key) => {
        if (key === KEY && KAPUTT.has(key)) { gefallen = true; return; }
        if (gefallen && !relu && key !== KEY) {
          relu = true; KAPUTT.clear(); HOOK = null;
          await sGet(KEY, null);   // un autre lecteur relit (session revenue / réseau revenu)
        }
      };
      const r = await ergebnis(backupWiederherstellen(photo, WER));
      HOOK = null; KAPUTT.clear();
      let nach = "non joué";
      if (!(r && r.verweigert)) {
        await letzteWiederherstellungRueckgaengig({ wer: "Sarah Kim", grund: "Bank", rolle: "master" });
        nach = LAGER.get(KEY);
      }
      MES(`X1-${status} ${fam} MESURE · relu=${relu} | refus=${r && r.verweigert ? r.message : null} | après retour=${nach}`);
      expect(relu).toBe(true);
      expect(r && r.verweigert, "refus").toBe(true);
      expect(r.message).toContain(KEY);
      expect(LAGER.get(KEY), "rien n'est effacé").toBe(avant);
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
    expect(Object.keys(p.keys)).toContain("plan:week:KW39");
    expect(p.wochen).toBe(2);
    // et la restauration d'une maison saine garde son retour
    const r = await ergebnis(backupWiederherstellen(await photoAlt(), WER));
    expect(r && r.verweigert, "maison saine : pas de refus").toBeFalsy();
  });
});
