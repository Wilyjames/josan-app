// ============================================================
//  NUIT 21.11.2026 (M8.material, n°147, repris de lnw — M6 ojns ; constat gi8f) — L'ANCIEN MaChat (repli
//  `ma.team = alt`, App.jsx) : LIRE LE FIL DISPO SOLDE « NEUE MITTEILUNG ».
//  Le nouveau fil (DispoFaden, n°36) solde la cloche `mitteilung:<msgId>:ma:<maId>` de chaque message lu ; l'ancien
//  posait la quittance et laissait la cloche non lue. Sous la clé NEUVE `team:machat_glocke_gelesen_1121`
//  ("an" seul allume) : mêmes règles que le nouveau fil, en tâche de fond. Clé éteinte : rien n'est lu.
//  MaChat n'est pas exporté d'App.jsx : le banc joue la porte du module (backend de démonstration réel des
//  cloches) et vérifie à la source que MaChat l'appelle, au bon endroit. MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository: N, _resetDemo } = await import("../../modules/notifications/repository.js");
const { mitteilungNotif } = await import("../../modules/notifications/ereignisse.js");
const lade = () => import("../../modules/maTeamB1/maChatGlocke.js").catch(() => ({}));

const KLE = "team:machat_glocke_gelesen_1121";
const ICH = "ma-147";
const WHO = { art: "ma", id: ICH };
const MSGS = [
  { id: "d1", maId: ICH, from: "dispo", text: "Bitte KW 48 melden", ts: "2026-11-20T07:10:00Z", rm: true },
  { id: "d2", maId: ICH, from: "dispo", text: "Rückruf", ts: "2026-11-20T07:12:00Z", rm: true },
  { id: "e1", maId: ICH, from: "ma", text: "Mache ich", ts: "2026-11-20T07:15:00Z", rd: false, rm: true },
];
const ruhig = () => new Promise((r) => { setTimeout(r, 40); });
const glocke = (msgId) => mitteilungNotif(ICH, { msgId, text: "Text", von: "Disposition" });
/** Les cloches posées par le banc (le backend de démonstration en sème trois autres), encore non lues. */
const offen = async () => (await N.list(WHO)).filter((n) => /^(mitteilung|chat):/.test(n.id) && !n.gelesen_am).map((n) => n.id).sort();

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  await N.sende(glocke("d1")); await N.sende(glocke("d2")); await N.sende(glocke("weg"));
  await N.sende({ id: `chat:k1:m9:ma:${ICH}`, an: `ma:${ICH}`, typ: "chat_nachricht", titel: "Neue Nachricht", text: "x" });
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("NUIT 21.11 · n°147 — l'ancien MaChat solde « Neue Mitteilung » à la lecture", () => {
  it("clé AN : les cloches des messages Dispo du fil tombent (d1, d2) ; celle d'un message absent et celle d'un autre type restent", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const M = await lade();
    expect(typeof M.maChatGlockenLesen, "la porte existe").toBe("function");
    const n = await M.maChatGlockenLesen({ maId: ICH, quittiert: true, nurLesen: false, msgs: MSGS, versucht: new Set() });
    await ruhig();
    expect(n).toBe(2);
    expect(await offen()).toEqual([`chat:k1:m9:ma:${ICH}`, `mitteilung:weg:ma:${ICH}`].sort());
  });

  it("clé AN : une fois par cloche et par montage — la relecture ne relance pas l'appel", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const M = await lade();
    const v = new Set();
    const mark = vi.spyOn(N, "markGelesen");
    await M.maChatGlockenLesen({ maId: ICH, quittiert: true, msgs: MSGS, versucht: v });
    await M.maChatGlockenLesen({ maId: ICH, quittiert: true, msgs: MSGS, versucht: v });
    await ruhig();
    expect(mark).toHaveBeenCalledTimes(2);
  });

  it("clé AN : le fil N'ATTEND PAS la cloche (porte muette → la porte rend la main)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const M = await lade();
    vi.spyOn(N, "markGelesen").mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([M.maChatGlockenLesen({ maId: ICH, quittiert: true, msgs: MSGS }), new Promise((ok) => setTimeout(() => ok("FIGÉ"), 1500))]);
    expect(r).toBe(2);
  });

  it("clé AN : porte qui lève → avalé, la porte rend", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const M = await lade();
    vi.spyOn(N, "markGelesen").mockImplementation(() => Promise.reject(new Error("42501")));
    expect(await M.maChatGlockenLesen({ maId: ICH, quittiert: true, msgs: MSGS })).toBe(2);
    await ruhig();
  });

  it("clé AN : sans quittance (regard d'un autre) ou en Nur-Ansicht → rien", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const M = await lade();
    expect(await M.maChatGlockenLesen({ maId: ICH, quittiert: false, msgs: MSGS })).toBe(0);
    expect(await M.maChatGlockenLesen({ maId: ICH, quittiert: true, nurLesen: true, msgs: MSGS })).toBe(0);
    await ruhig();
    expect(await offen()).toHaveLength(4);
  });

  it("À LA SOURCE : MaChat appelle le crochet APRÈS `seg`, avec la quittance, la Nur-Ansicht et les messages du fil", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const start = app.indexOf("function MaChat(");
    const ende = app.indexOf("\nfunction ", start + 10);
    const koerper = app.slice(start, ende);
    const seg = koerper.indexOf('const[seg,setSeg]=useState("team");');
    const ruf = koerper.indexOf("useMaChatGlocke({me,quittiert,nurLesen,msgs,seg});");
    expect(seg).toBeGreaterThan(0);
    expect(ruf, "MaChat appelle useMaChatGlocke").toBeGreaterThan(seg);
    expect(app).toMatch(/import \{ useMaChatGlocke \} from "\.\.\/modules\/maTeamB1\/maChatGlocke\.js";/);
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : aucune lecture de la cloche, rien ne tombe — l'app d'hier`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const M = await lade();
      const list = vi.spyOn(N, "list");
      const n = M.maChatGlockenLesen ? await M.maChatGlockenLesen({ maId: ICH, quittiert: true, msgs: MSGS }) : 0;
      expect(n).toBe(0);
      expect(list).not.toHaveBeenCalled();
      list.mockRestore();
      expect(await offen()).toHaveLength(4);
    });
});
