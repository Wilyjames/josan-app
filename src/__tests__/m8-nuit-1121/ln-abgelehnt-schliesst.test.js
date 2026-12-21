// ============================================================
//  NUIT 21.11.2026 (M8.ma, relève 3) — n°180 · L'ENTRÉE DE KOORDINATION « LN abgelehnt: … »
//  RESTE OUVERTE APRÈS L'ACCEPTATION.
//
//  Un refus du LN-Management pose chez l'Einsatzleitung une entrée de Koordination
//  (`ln-abgelehnt:<key>`, managementRepository.js `lnAblehnungEskalieren`). Le Nachweis est
//  corrigé, redéposé, ACCEPTÉ : l'entrée reste « offen » dans « Meine Aufgaben » de
//  l'Einsatzleitung — une tâche dont l'objet n'existe plus (constat rlgc, limite (b)).
//
//  DÉCIDÉ (propriétaire, QCM 04:52Z, question 10 → A) : elle se ferme seule, sous la clé
//  NEUVE `ln:abgelehnt_schliesst_1121`, AUS par défaut (une entrée visible quitte une liste).
//   · « akzeptieren » et « als erhalten » ferment l'entrée encore ouverte : « geprüft », par la
//     porte des tâches, au titre du LN-Management qui l'a posée ;
//   · une entrée déjà close par un humain, ou absente : rien ;
//   · EN TÂCHE DE FOND : l'acceptation n'attend pas, un refus de la porte ne dé-juge rien.
//  Clé AUS : aujourd'hui, à l'identique. Données inventées. MEM + backend KV (comme lnw-glocken).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { notificationsRepository, _resetDemo, _kvBackend as kv } from "../../modules/notifications/repository.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { todosFiltern } from "../../modules/koordination/logic.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const KLE = "ln:abgelehnt_schliesst_1121";
const lies = (p) => { try { return fs.readFileSync(path.resolve(process.cwd(), p), "utf8"); } catch { return ""; } };
const EL = { art: "dispo", drole: "einsatzleiter" };
const MA = { art: "ma", id: "nuit-ln-ma-02" };
let n = 0;
const neueKey = () => `19.10-25.10.26|3|${n++ % 5}`;
const warte = (ms = 40) => new Promise((r) => setTimeout(r, ms));
const dep = (key, fid) => lnRepository.einreichen({ key, fileId: fid, fname: "ln.pdf", wer: "Sakra Test", quelle: "sakra", baustelle: "NUIT-BAU", datumLabel: "Di 20.10." });
const rec = async (key) => (await lnRepository.list())[key];
const ablehnen = async (key) => lnManagementRepository.ablehnen({ key, rec: await rec(key), grundId: "unleserlich", note: "",
  akteur: "LNB", baustelle: "NUIT-BAU", wer: "Sakra Test", maId: MA.id, sprache: "de" });
const akzeptieren = async (key) => lnManagementRepository.akzeptieren({ key, rec: await rec(key), akteur: "LNB", baustelle: "NUIT-BAU", wer: "Sakra Test" });
const erhalten = async (key) => lnManagementRepository.alsErhalten({ key, rec: await rec(key), akteur: "LNB", baustelle: "NUIT-BAU", wer: "Sakra Test" });
const eintrag = async (key) => ((await koordinationRepository.uebersicht()).todos || []).find((t) => t.id === `ln-abgelehnt:${key}`);
/** « Meine Aufgaben » de l'Einsatzleitung : ce qui n'est ni fini ni abandonné. */
const offenBeiEL = async () => todosFiltern((await koordinationRepository.uebersicht()).todos, { rolle: "einsatzleiter" })
  .filter((t) => !["erledigt", "geprueft", "storniert", "verworfen"].includes(t.status));
/** Refusé, corrigé, redéposé : l'entrée existe, ouverte. */
const abgelehntUndKorrigiert = async () => { const key = neueKey(); await dep(key, "g-1"); await ablehnen(key); await dep(key, "g-2"); return key; };

beforeEach(() => {
  setDemo(true); _resetDemo(); Object.keys(MEM).forEach((k) => delete MEM[k]);
  vi.restoreAllMocks();
  _readFromFuerBank({ [KLE]: "an" });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(notificationsRepository, "sende").mockImplementation((x) => kv.sende(x));
  vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation((id) => kv.zurueckziehen(id));
  vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation((ids) => kv.zurueckziehenAlle(ids));
});

describe("NUIT 21.11 · n°180 — « LN abgelehnt » se ferme seule à l'acceptation (clé an)", () => {
  it("le refus pose l'entrée, ouverte, chez l'Einsatzleitung (décor)", async () => {
    const key = await abgelehntUndKorrigiert();
    const t = await eintrag(key);
    expect(t && t.status).toBe("offen");
    expect(t.titel).toMatch(/^LN abgelehnt: NUIT-BAU/);
    expect((await offenBeiEL()).map((x) => x.id)).toEqual([`ln-abgelehnt:${key}`]);
  });

  it("akzeptieren : l'entrée passe « geprüft », elle quitte « Meine Aufgaben » de l'Einsatzleitung", async () => {
    const key = await abgelehntUndKorrigiert();
    await akzeptieren(key); await warte();
    const t = await eintrag(key);
    expect(t && t.status, "LN akzeptiert — die Aufgabe ist gegenstandslos").toBe("geprueft");
    expect(t.geprueftVon).toBe("LNB");
    expect(t.statusVerlauf[t.statusVerlauf.length - 1]).toMatchObject({ von: "offen", nach: "geprueft", wer: "LNB", rolle: "lnb" });
    expect(await offenBeiEL()).toHaveLength(0);
    // l'Einsatzleitung l'apprend par la cloche « geprüft » de la maison
    expect((await kv.list(EL)).some((x) => String(x.id).includes(`ln-abgelehnt:${key}`) && /gepr/i.test(`${x.titel} ${x.text}`))).toBe(true);
  });

  it("als erhalten : même fermeture", async () => {
    const key = await abgelehntUndKorrigiert();
    await erhalten(key); await warte();
    expect((await eintrag(key)).status).toBe("geprueft");
  });

  it("l'Einsatzleitung l'avait déjà rendue « erledigt » : l'acceptation la clôt", async () => {
    const key = await abgelehntUndKorrigiert();
    await koordinationRepository.todoStatus({ id: `ln-abgelehnt:${key}`, status: "erledigt", wer: "EL-Bank", rolle: "einsatzleiter" });
    await akzeptieren(key); await warte();
    expect((await eintrag(key)).status).toBe("geprueft");
  });

  it("déjà close par un humain (storniert) : elle n'est pas touchée", async () => {
    const key = await abgelehntUndKorrigiert();
    await koordinationRepository.todoStatus({ id: `ln-abgelehnt:${key}`, status: "storniert", wer: "GF-Bank", rolle: "chefin" });
    const status = vi.spyOn(koordinationRepository, "todoStatus");
    await akzeptieren(key); await warte();
    expect(status).not.toHaveBeenCalled();
    expect((await eintrag(key)).status).toBe("storniert");
  });

  it("un Nachweis jamais refusé : aucune entrée, aucun appel à la porte des tâches", async () => {
    const key = neueKey(); await dep(key, "g-1");
    const status = vi.spyOn(koordinationRepository, "todoStatus");
    const r = await akzeptieren(key); await warte();
    expect(r.rec.st).toBe("geprueft");
    expect(status).not.toHaveBeenCalled();
    expect(await eintrag(key)).toBeUndefined();
  });

  it("porte MUETTE : la Koordination ne répond jamais, l'acceptation rend la main", async () => {
    const key = await abgelehntUndKorrigiert();
    const lesen = vi.spyOn(koordinationRepository, "uebersicht").mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([akzeptieren(key), new Promise((ok) => { setTimeout(() => ok("HÄNGT"), 800); })]);
    expect(r).not.toBe("HÄNGT");
    expect(r.rec.st).toBe("geprueft");
    await warte();
    expect(lesen).toHaveBeenCalled();
  });

  it("porte QUI LÈVE : la fermeture est refusée, le Nachweis reste accepté, l'entrée reste ouverte, aucun rejet perdu", async () => {
    const key = await abgelehntUndKorrigiert();
    const verloren = []; const h = (e) => verloren.push(e);
    process.on("unhandledRejection", h);
    try {
      vi.spyOn(koordinationRepository, "todoStatus").mockImplementation(async () => { throw new Error("Ein anderes Gerät war schneller"); });
      const r = await akzeptieren(key);
      expect(r.rec.st).toBe("geprueft");
      await warte(); await warte();
    } finally { process.off("unhandledRejection", h); }
    expect(verloren).toHaveLength(0);
    expect((await rec(key)).st).toBe("geprueft");
    expect((await eintrag(key)).status).toBe("offen");
  });
});

describe("NUIT 21.11 · n°180 — clé AUS : aujourd'hui, à l'identique (témoin des cartes)", () => {
  it.each([["absente", undefined], ["vide", ""], ["« aus »", "aus"], ["« ein »", "ein"], ["true", true], ["« AN »", "AN"]])(
    "carte %s : le Nachweis est accepté, l'entrée reste « offen », la porte des tâches n'est pas appelée", async (_n, wert) => {
      _readFromFuerBank({ [KLE]: "an" });
      const key = await abgelehntUndKorrigiert();
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const status = vi.spyOn(koordinationRepository, "todoStatus");
      const lesen = vi.spyOn(koordinationRepository, "uebersicht");
      const r = await akzeptieren(key); await warte();
      expect(r.rec.st).toBe("geprueft");
      expect(status).not.toHaveBeenCalled();
      expect(lesen).not.toHaveBeenCalled();
      expect((await eintrag(key)).status).toBe("offen");
    });

  it("la clé se lit `schalterAn(CLÉ) === true` dans un try/catch, et elle a sa fiche", () => {
    const src = lies("src/modules/ln/abgelehntSchliesst.js");
    expect(src).toMatch(/try \{ return schalterAn\(LN_ABGELEHNT_SCHLIESST_SCHALTER\) === true; \} catch \{ return false; \}/);
    expect(src).toContain(`"${KLE}"`);
    expect(lies("docs/schalter/ln-abgelehnt-schliesst-1121.md")).toContain(KLE);
  });
});
