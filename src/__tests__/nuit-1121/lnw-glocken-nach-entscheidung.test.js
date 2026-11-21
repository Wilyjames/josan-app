// ============================================================
//  NUIT 1121 · M8.lnw — LES CLOCHES D'UN LEISTUNGSNACHWEIS S'ÉTEIGNENT QUAND
//  IL EST JUGÉ.
//
//  §11.1 (Konzept Optimierung 08.08, `notifications/repository.js#zurueckziehen`) :
//  « la notification disparaît quand le problème est RÉSOLU », et c'est
//  l'émetteur du fait qui la retire par son id déterministe. Constat (base
//  3858760959) : dans tout le circuit LN, seul le RETRAIT du dépôt par le
//  Mitarbeiter retire une cloche (`ln-eingereicht:<key>`). Donc :
//   · le LN accepté ou refusé laisse « Leistungsnachweis eingereicht »
//     (wichtig) dans « Zu erledigen » du LN-Management ;
//   · le LN corrigé puis ACCEPTÉ laisse « Leistungsnachweis abgelehnt » chez
//     le Mitarbeiter, « LN 2× abgelehnt — Eskalation » (kritisch) chez le
//     Teamleiter et « LN abgelehnt: … » chez Einsatzleitung et Projektmanager.
//  Le journal (Verlauf) garde tout ; la cloche, elle, dit ce qui reste à faire.
//  Données inventées. MEM + backend KV des notifications (comme ln-l3).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { notificationsRepository, _resetDemo, _kvBackend as kv } from "../../modules/notifications/repository.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository, LN_ABLEHNUNG_EMPFAENGER } from "../../modules/ln/managementRepository.js";
import { lnGlockenNachAkzeptanz, LN_GLOCKEN_NACH_ENTSCHEIDUNG_SCHALTER } from "../../modules/ln/glockenNachEntscheidung.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const LNB = { art: "dispo", drole: "lnb" };
const TL = { art: "dispo", drole: "teamleiter" };
const EL = { art: "dispo", drole: "einsatzleiter" };
const PM = { art: "dispo", drole: "projektmanager" };
const MA = { art: "ma", id: "nuit-ln-ma-01" };
let n = 0;
const neueKey = () => `12.10-18.10.26|2|${n++ % 5}`;
const hat = async (who, id) => (await kv.list(who)).some((x) => x.id === id);
const warte = (ms = 15) => new Promise((r) => setTimeout(r, ms));
const dep = (key, fid) => lnRepository.einreichen({ key, fileId: fid, fname: "ln.pdf", wer: "Sakra Test", quelle: "sakra", baustelle: "NUIT-BAU", datumLabel: "Di 13.10." });
const rec = async (key) => (await lnRepository.list())[key];
const ablehnen = async (key) => lnManagementRepository.ablehnen({ key, rec: await rec(key), grundId: "unleserlich", note: "",
  akteur: "LNB", baustelle: "NUIT-BAU", wer: "Sakra Test", maId: MA.id, sprache: "de" });
const akzeptieren = async (key) => lnManagementRepository.akzeptieren({ key, rec: await rec(key), akteur: "LNB", baustelle: "NUIT-BAU", wer: "Sakra Test" });

beforeEach(() => {
  setDemo(true); _resetDemo(); Object.keys(MEM).forEach((k) => delete MEM[k]);
  vi.restoreAllMocks();
  _readFromFuerBank({ [LN_GLOCKEN_NACH_ENTSCHEIDUNG_SCHALTER]: "an" });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(notificationsRepository, "sende").mockImplementation((x) => kv.sende(x));
  vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation((id) => kv.zurueckziehen(id));
  vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation((ids) => kv.zurueckziehenAlle(ids));
});

describe("LN · la cloche suit la décision", () => {
  it("accepté : « Leistungsnachweis eingereicht » quitte la cloche du LN-Management", async () => {
    const key = neueKey();
    await dep(key, "g-a1");
    expect(await hat(LNB, `ln-eingereicht:${key}`)).toBe(true);
    await akzeptieren(key); await warte();
    expect(await hat(LNB, `ln-eingereicht:${key}`), "geprüft — nichts mehr zu erledigen").toBe(false);
  });

  it("refusé : « eingereicht » tombe, le refus sonne chez le Mitarbeiter", async () => {
    const key = neueKey();
    await dep(key, "g-b1");
    await ablehnen(key); await warte();
    expect(await hat(LNB, `ln-eingereicht:${key}`)).toBe(false);
    expect(await hat(MA, `ln-abgelehnt:${key}`)).toBe(true);
    expect(await hat(EL, `ln-abgelehnt-esk:einsatzleiter:${key}`)).toBe(true);
  });

  it("refusé deux fois, corrigé, ACCEPTÉ : plus aucune cloche de refus nulle part", async () => {
    const key = neueKey();
    await dep(key, "g-c1"); await ablehnen(key); await warte();
    await dep(key, "g-c2"); await ablehnen(key); await warte();
    expect(await hat(TL, `ln-eskalation:${key}`)).toBe(true);
    await dep(key, "g-c3");
    expect(await hat(LNB, `ln-eingereicht:${key}`), "la correction rallume la cloche du LN-Management").toBe(true);
    await akzeptieren(key); await warte();
    expect(await hat(MA, `ln-abgelehnt:${key}`), "akzeptiert — « abgelehnt » darf nicht mehr läuten").toBe(false);
    expect(await hat(TL, `ln-eskalation:${key}`)).toBe(false);
    expect(await hat(EL, `ln-abgelehnt-esk:einsatzleiter:${key}`)).toBe(false);
    expect(await hat(PM, `ln-abgelehnt-esk:projektmanager:${key}`)).toBe(false);
    expect(await hat(LNB, `ln-eingereicht:${key}`)).toBe(false);
  });

  it("la décision d'un Nachweis ne touche pas les cloches d'un autre", async () => {
    const a = neueKey(), b = neueKey();
    await dep(a, "g-d1"); await dep(b, "g-d2");
    await akzeptieren(a); await warte();
    expect(await hat(LNB, `ln-eingereicht:${b}`)).toBe(true);
  });

  it("hors ligne : la décision n'attend pas le retrait des cloches", async () => {
    const key = neueKey();
    await dep(key, "g-e1");
    notificationsRepository.zurueckziehenAlle.mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([akzeptieren(key), new Promise((res) => setTimeout(() => res("haengt"), 500))]);
    expect(r).not.toBe("haengt");
    expect((await rec(key)).st).toBe("geprueft");
  });

  it("« als erhalten » sur un dépôt : jugé aussi — « eingereicht » tombe", async () => {
    const key = neueKey();
    await dep(key, "g-f1");
    await lnManagementRepository.alsErhalten({ key, rec: await rec(key), akteur: "LNB", baustelle: "NUIT-BAU", wer: "Sakra Test" }); await warte();
    expect((await rec(key)).st).toBe("whatsapp");
    expect(await hat(LNB, `ln-eingereicht:${key}`)).toBe(false);
  });

  it("témoin, clé AUS : aujourd'hui — aucun retrait n'est demandé, les cloches restent", async () => {
    _readFromFuerBank({});
    const a = neueKey(), b = neueKey(), c = neueKey();
    await dep(a, "g-g1"); await akzeptieren(a);
    await dep(b, "g-g2"); await ablehnen(b);
    await dep(c, "g-g3"); await lnManagementRepository.alsErhalten({ key: c, rec: await rec(c), akteur: "LNB", baustelle: "NUIT-BAU", wer: "Sakra Test" });
    await warte();
    expect(notificationsRepository.zurueckziehenAlle).not.toHaveBeenCalled();
    for (const k of [a, b, c]) expect(await hat(LNB, `ln-eingereicht:${k}`)).toBe(true);
  });

  it("la liste du retrait suit les profils que le refus fait sonner (LN_ABLEHNUNG_EMPFAENGER)", () => {
    const ids = lnGlockenNachAkzeptanz("K");
    for (const drole of LN_ABLEHNUNG_EMPFAENGER) expect(ids).toContain(`ln-abgelehnt-esk:${drole}:K`);
    expect(ids).toEqual(expect.arrayContaining(["ln-eingereicht:K", "ln-abgelehnt:K", "ln-eskalation:K"]));
    expect(ids).toHaveLength(3 + LN_ABLEHNUNG_EMPFAENGER.length);
  });
});
