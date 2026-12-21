// ============================================================
//  NUIT 21.11.2026 (M8.ma, relève 3) — n°105 · « SCHULUNG ZUWEISEN » N'A AUCUN EFFET
//  CHEZ LE MITARBEITER.
//
//  Disposition › Team › Postfach › ⋮ Aktionen › « ＋ Schulung » › « Zuweisen »
//  (PostfachAktionen.jsx → postfachAktionen.schulungZuweisen → RPC team_schulung_zuweisen) :
//  le serveur écrit, l'écran dit « Schulung zugewiesen » — et rien n'arrive chez le
//  Mitarbeiter : aucun de ses écrans ne lit team_schulungen_lesen, aucune cloche ne part.
//
//  DÉCIDÉ (propriétaire, QCM 04:52Z, question 4 → A) : une cloche au Mitarbeiter, sous la clé
//  NEUVE `schulung:zuweisung_glocke_1121`, AUS par défaut.
//   · une cloche par Schulung et par destinataire (id fixe), `seit` = l'instant de l'acte ;
//   · en TÂCHE DE FOND : le geste n'attend jamais la cloche, un refus de la cloche ne dé-écrit rien ;
//   · le serveur refuse la Schulung → rien ne sonne.
//  Clé AUS : le geste d'aujourd'hui, à l'identique (même appel, même retour, aucune cloche).
//  Le chemin TABLES est joué par le banc voisin (…-tabellen-pglite). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const H = vi.hoisted(() => ({ rpc: null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => H.rpc(...a) } }));
vi.mock("../../lib/demo/kommWelt.js", () => ({ kommWelt: () => null }));

import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { _kvBackend, _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { postfachAktionen } from "../../modules/dispoteam/komm/postfachAktionen.js";

const KLE = "schulung:zuweisung_glocke_1121";
const lade = () => import("../../modules/dispoteam/komm/schulungZuweisungGlocke.js").catch(() => ({}));
const lies = (p) => { try { return fs.readFileSync(path.resolve(process.cwd(), p), "utf8"); } catch { return ""; } };

const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const NEU = { thema: "Unterweisung Arbeiten im Gleisbereich", datum: "2026-12-03", notiz: "nur intern" };
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 12); }); };
const glockenVon = async (maId) => (await _kvBackend.list({ art: "ma", id: maId })).filter((n) => n.typ === "schulung_zugewiesen");
const serverJa = () => vi.fn(async (_name, args) => ({ data: { id: args.p_id, neu: true }, error: null }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur(DISPO);
  H.rpc = serverJa();
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("NUIT 21.11 · n°105 — Schulung zuweisen sonne chez le Mitarbeiter (clé an)", () => {
  it("une cloche « Schulung zugewiesen » NON LUE chez le Mitarbeiter visé, id par Schulung", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const r = await postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: false });
    expect(r && r.neu).toBe(true);
    await ruhe();
    const g = await glockenVon("M1");
    expect(g).toHaveLength(1);
    expect(g[0].id).toBe(`schulung-zugewiesen:${r.id}:ma:M1`);
    expect(g[0].an).toBe("ma:M1");
    expect(g[0].prioritaet).toBe("wichtig");
    expect(g[0].gelesen_am || null).toBeNull();
    expect(g[0].titel).toBe("Schulung zugewiesen");
    expect(g[0].text).toBe("Dir wurde eine Schulung zugewiesen: Unterweisung Arbeiten im Gleisbereich · Do., 03.12.2026. Fragen? Schreib der Disposition.");
    expect(g[0].text).not.toMatch(/nur intern/);                    // la Notiz reste au bureau
    expect(g[0].ziel).toEqual({ tab: "chat" });
    expect(Number.isNaN(Date.parse(g[0].seit))).toBe(false);          // l'instant de l'acte
    expect(await glockenVon("M2")).toHaveLength(0);                   // personne d'autre
  });

  it("sans date : la phrase ne promet aucun jour", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await postfachAktionen.schulungZuweisen("M1", { thema: "  Ersthelfer  ", datum: "", notiz: "" }, { nurLesen: false });
    await ruhe();
    const g = await glockenVon("M1");
    expect(g).toHaveLength(1);
    expect(g[0].text).toBe("Dir wurde eine Schulung zugewiesen: Ersthelfer. Fragen? Schreib der Disposition.");
  });

  it("deux Schulungen = deux cloches ; la même Schulung réémise porte un nouvel instant (elle re-sonne)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: false });
    await postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: false });
    await ruhe();
    expect(await glockenVon("M1")).toHaveLength(2);
    const { schulungZugewiesenNotif } = await lade();
    expect(typeof schulungZugewiesenNotif).toBe("function");
    const a = schulungZugewiesenNotif("M1", { schulId: "schul-abc-123456", thema: "Ersthelfer", seit: "2026-11-21T05:00:00.000Z" });
    const b = schulungZugewiesenNotif("M1", { schulId: "schul-abc-123456", thema: "Ersthelfer", seit: "2026-11-21T05:10:00.000Z" });
    expect(a.id).toBe(b.id); expect(a.text).toBe(b.text); expect(a.seit).not.toBe(b.seit);
    expect(schulungZugewiesenNotif("", { schulId: "schul-abc-123456", thema: "Ersthelfer" })).toBeNull();   // « ma: » n'atteint personne
    expect(schulungZugewiesenNotif("M1", { schulId: "", thema: "Ersthelfer" })).toBeNull();
    expect(schulungZugewiesenNotif("M1", { schulId: "schul-abc-123456", thema: " " })).toBeNull();
  });

  it("le serveur REFUSE la Schulung : le geste lève comme aujourd'hui, rien ne sonne", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    H.rpc = vi.fn(async () => ({ data: null, error: { message: "Keine Berechtigung", code: "42501" } }));
    const sende = vi.spyOn(notificationsRepository, "sendeAlle");
    await expect(postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: false })).rejects.toThrow("Keine Berechtigung");
    await ruhe();
    expect(sende).not.toHaveBeenCalled();
    expect(await glockenVon("M1")).toHaveLength(0);
  });

  it("Nur-Ansicht et thème vide : ni appel, ni cloche", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const sende = vi.spyOn(notificationsRepository, "sendeAlle");
    expect(await postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: true })).toBeNull();
    await expect(postfachAktionen.schulungZuweisen("M1", { thema: " " }, { nurLesen: false })).rejects.toThrow("Bitte ein Thema eingeben");
    await ruhe();
    expect(H.rpc).not.toHaveBeenCalled();
    expect(sende).not.toHaveBeenCalled();
  });

  it("porte MUETTE : la cloche ne répond jamais, le geste rend la main avec la réponse du serveur", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const sende = vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: false }), new Promise((ok) => { setTimeout(() => ok("HÄNGT"), 400); })]);
    expect(r).not.toBe("HÄNGT");
    expect(r && r.neu).toBe(true);
    await ruhe();
    expect(sende).toHaveBeenCalledTimes(1);
  });

  it("porte QUI LÈVE : la cloche est refusée, le geste réussit quand même, sans rejet perdu", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const verloren = []; const h = (e) => verloren.push(e);
    process.on("unhandledRejection", h);
    try {
      vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(async () => { throw new Error("42501"); });
      const r = await postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: false });
      expect(r && r.neu).toBe(true);
      await ruhe(); await new Promise((ok) => { setTimeout(ok, 30); });
    } finally { process.off("unhandledRejection", h); }
    expect(verloren).toHaveLength(0);
  });
});

describe("NUIT 21.11 · n°105 — clé AUS : le geste d'aujourd'hui, à l'identique (témoin des cartes)", () => {
  it.each([["absente", undefined], ["vide", ""], ["« aus »", "aus"], ["« ein »", "ein"], ["true", true], ["« AN »", "AN"]])(
    "carte %s : même appel au serveur, même retour, AUCUNE cloche", async (_n, wert) => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const sende = vi.spyOn(notificationsRepository, "sendeAlle");
      const r = await postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: false });
      await ruhe();
      expect(H.rpc).toHaveBeenCalledTimes(1);
      const [name, args] = H.rpc.mock.calls[0];
      expect(name).toBe("team_schulung_zuweisen");
      expect(args).toEqual({ p_id: args.p_id, p_ma: "ma:M1", p_thema: NEU.thema, p_datum: "2026-12-03", p_notiz: "nur intern" });
      expect(r).toEqual({ id: args.p_id, neu: true });
      expect(sende).not.toHaveBeenCalled();
      expect(await glockenVon("M1")).toHaveLength(0);
    });

  it("sans carte lue du tout : AUS", async () => {
    _readFromFuerBank(null);
    const sende = vi.spyOn(notificationsRepository, "sendeAlle");
    await postfachAktionen.schulungZuweisen("M1", NEU, { nurLesen: false });
    await ruhe();
    expect(sende).not.toHaveBeenCalled();
  });

  it("la clé se lit `schalterAn(CLÉ) === true` dans un try/catch, et elle a sa fiche", async () => {
    const src = lies("src/modules/dispoteam/komm/schulungZuweisungGlocke.js");
    expect(src).toMatch(/try \{ return schalterAn\(SCHULUNG_ZUWEISUNG_GLOCKE\) === true; \} catch \{ return false; \}/);
    expect(src).toContain(`"${KLE}"`);
    expect(lies("docs/schalter/schulung-zuweisung-glocke-1121.md")).toContain(KLE);
  });
});
