// ============================================================
//  FONCTIONS-1 (26.12.2026) — le LN part avec SA pièce, même quand elle a quitté la base : renvoi { kvDatei: 1 } posé par
//  la vraie kv_datei_auslagern, contenu dans le stockage simulé, empreinte vérifiée. Fonction de bord LIVRÉE, PGlite,
//  Microsoft Graph SIMULÉ : aucun mail, aucun réseau. Décor : offenbach-mail-1204-welt.js. Données inventées.
//  Stockage muet : l'envoi attend, aucun essai compté, il part seul ensuite — une fois.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { createHash } from "node:crypto";
import { weltAufbauen, PF, W51, PDF_B64 } from "./offenbach-mail-1204-welt.js";
import { dateiVerweis } from "../../../../lib/dateienSpeicher.js";

const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const KEYS = ["file:dokp-lnf1", "file:dokp-lnf2"];
const LANG = "JVBERi0xLjQK" + "QUJD".repeat(3000);   // assez grand pour quitter la base
let w;
beforeAll(async () => { w = await weltAufbauen(); }, 240000);
afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { vi.useRealTimers(); await w.ende(); });

const wert = async (k) => (await w.q("select value from public.app_state where key = $1", [k]))[0].value;
/** Les pièces quittent la base par la vraie porte ; l'objet du stockage = l'ancienne valeur, octet pour octet. */
async function auslagern(keys = KEYS) {
  await w.q(`update public.app_config set value = value || '{"dateien:auslagern_1225":"an"}'::jsonb where key = 'read_from'`);
  await w.db.exec("create schema if not exists storage; create table if not exists storage.objects (bucket_id text, name text)");
  for (const k of keys) {
    await w.setzen(k, { name: "Prüf-ä.pdf", type: "application/pdf", data: `data:application/pdf;base64,${LANG}` });
    const text = await wert(k);
    w.ablage.objekte.set(k, text);
    await w.q("insert into storage.objects values ('kv-dateien', $1)", [k]);
    expect((await w.q("select public.kv_datei_auslagern($1, $2) r", [k, sha(text)]))[0].r).toBe("ausgelagert");
    const v = dateiVerweis(await wert(k));
    expect(v && v.objekt).toBe(sha(text)); expect(v.data).toBeUndefined();
  }
}
let uhr = 0;
const um = (iso) => { uhr = Date.parse(iso); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(uhr); };
const montag = () => um("2026-12-21T07:03:00Z");   // le Termin : lundi 08:00 à Berlin, premier passage à 08:03
const tic = async (min = 0) => { uhr += min * 60_000; vi.setSystemTime(uhr); return w.dienst(); };
const mailsF = () => w.graph.postfach.filter((m) => /F-2026-000[12]/.test(m.message.subject));
const zeileF = async () => (await w.versand()).filter((v) => v.projekt_key === PF.id);
const offeneGlocken = async () => (await w.glocken("fehler")).filter((g) => !g.zurueckgezogen_am && /LN-Versand/.test(g.titel));

describe("la pièce sort du stockage", () => {
  it("premier envoi du lundi : un mail, ses deux PDF, lus sous le nom exact, octet pour octet", async () => {
    await auslagern(); montag();
    await tic();
    expect(mailsF()).toHaveLength(1);
    expect(mailsF()[0].message.attachments.map((a) => a.contentBytes)).toEqual([LANG, LANG]);
    expect(w.ablage.gelesen).toEqual(KEYS.map((k) => "kv-dateien/" + k));
    expect(await zeileF()).toMatchObject([{ status: "gesendet", versuche: 1 }]);
    await tic(10); await tic(10);
    expect(mailsF()).toHaveLength(1);
  });
  it("pièce restée entière en base : le stockage n'est pas demandé", async () => {
    w.ablage.stumm = 503;
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: true, lns: 2 });
    expect(mailsF()[0].message.attachments.map((a) => a.contentBytes)).toEqual([PDF_B64, PDF_B64]);
    expect(w.ablage.gelesen).toEqual([]);
  });
  it("autre contenu au stockage (même pour UN octet) : aucun mail, aucun appel Microsoft, la cloche le dit", async () => {
    await auslagern();
    w.ablage.objekte.set(KEYS[1], w.ablage.objekte.get(KEYS[1]) + " ");
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false, grund: "pdf", meldung: expect.stringContaining("nicht das freigegebene") });
    expect(w.graph.anrufe).toEqual([]);
    expect(await zeileF()).toMatchObject([{ status: "fehler", fehler: "pdf_unstimmig" }]);
    expect((await offeneGlocken())[0].text).toContain("nicht das freigegebene");
  });
  it("objet introuvable, ou ligne absente en base : « PDF fehlt », jamais un mail sans pièce", async () => {
    await auslagern(); w.ablage.objekte.delete(KEYS[0]);
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false, grund: "pdf" });
    expect(await zeileF()).toMatchObject([{ status: "fehler", fehler: "pdf_fehlt" }]);
    expect(w.graph.anrufe).toEqual([]);
  });
});

describe("stockage muet : attendre, réessayer, une seule fois dehors", () => {
  for (const art of [503, 500, 400, "netz"]) it(`muet (${art}) : trois heures de panne ne brûlent aucun essai, puis le mail part seul`, async () => {
    await auslagern(); montag(); w.ablage.stumm = art;
    await tic();
    expect(w.graph.anrufe.filter((a) => a.host === "graph.microsoft.com" && a.m === "POST")).toEqual([]);
    expect(await zeileF()).toMatchObject([{ status: "fehler", fehler: "ablage_stumm", versuche: 1 }]);
    expect((await offeneGlocken()).filter((g) => g.titel === "LN-Versand wartet").length).toBeGreaterThan(0);
    for (let i = 0; i < 18; i += 1) await tic(10);
    expect(mailsF()).toEqual([]);
    expect(await zeileF()).toMatchObject([{ status: "fehler", versuche: 1 }]);
    w.ablage.stumm = null;
    await tic(10);
    expect(mailsF()).toHaveLength(1);
    expect(mailsF()[0].message.attachments).toHaveLength(2);
    expect(await zeileF()).toMatchObject([{ status: "gesendet", versuche: 2 }]);
    expect(await offeneGlocken()).toEqual([]);
    await tic(10);
    expect(mailsF()).toHaveLength(1);
  });
  it("un passage ne demande qu'une fois à un stockage muet", async () => {
    await auslagern([...KEYS, "file:dokp-lnk1"]); montag(); w.ablage.stumm = 503;
    await tic();
    expect(w.ablage.gelesen).toHaveLength(1);
  });
  it("le mail est parti mais la réponse s'est perdue, PUIS le stockage se tait : retrouvé, jamais renvoyé", async () => {
    await auslagern(); montag(); w.graph.senden["z1@example.com"] = ["verloren", "verloren", "verloren", "verloren"]; w.graph.suche = 503;
    await tic();
    const n = mailsF().length;
    expect(n).toBe(1); expect((await zeileF())[0].status).toBe("fehler");
    w.ablage.stumm = 503; await tic(10); await tic(10);
    w.ablage.stumm = null; w.graph.suche = "ok"; w.graph.senden = {};
    await tic(10); await tic(10);
    expect(mailsF()).toHaveLength(1);
    expect((await zeileF())[0].status).toBe("gesendet");
  });
  it("à la main : la phrase dit qu'il part seul ; un « Erneut senden » d'un LN déjà parti n'ouvre rien et le dit", async () => {
    await auslagern(); w.ablage.stumm = 503;
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: false, grund: "ablage", meldung: expect.stringContaining("von selbst") });
    expect(w.graph.anrufe).toEqual([]);
    w.ablage.stumm = null;
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ grund: "nichts" });   // il attend déjà : pas un second envoi
    montag(); await tic();
    expect(mailsF()).toHaveLength(1);
    w.ablage.stumm = 503;
    const vor = (await w.versand()).length;
    expect(await w.ruf("erneut", { projekt_key: PF.id, tag: W51, grund: "Bitte noch einmal" })).toMatchObject({ ok: false, meldung: expect.stringContaining("noch einmal") });
    expect(await w.versand()).toHaveLength(vor);
    expect(mailsF()).toHaveLength(1);
  });
});

describe("base muette", () => {
  it("sur la pièce : même attente que le stockage, jamais « PDF fehlt »", async () => {
    montag(); w.dbStumm = (x) => x.startsWith("tabelle:app_state:file:");
    await tic(); await tic(10);
    expect(mailsF()).toEqual([]);
    expect(await zeileF()).toMatchObject([{ status: "fehler", fehler: "ablage_stumm", versuche: 1 }]);
    w.dbStumm = null; await tic(10);
    expect(mailsF()).toHaveLength(1);
  });
  it("à l'ouverture de l'envoi : le Termin n'est pas perdu, le passage suivant l'envoie", async () => {
    montag(); w.dbStumm = (x) => x === "rpc:ln_mail_versand_beginnen";
    await tic();
    expect(await w.versand()).toEqual([]);
    w.dbStumm = null; await tic(10);
    expect(mailsF()).toHaveLength(1);
    await tic(10);
    expect(mailsF()).toHaveLength(1);
  });
});
