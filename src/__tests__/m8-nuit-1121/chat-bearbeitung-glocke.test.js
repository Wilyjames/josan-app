// ============================================================
//  NUIT 21.11 · n°146 — UNE NACHRICHT CORRIGÉE (✎) NE LAISSE PAS L'ANCIEN
//  APERÇU DANS LA CLOCHE.
//  L'homme corrige son message dans la fenêtre des 30 minutes
//  (chat/repository.js#nachrichtBearbeiten) : la bulle dit le nouveau texte,
//  la cloche « Neue Nachricht: … » posée à l'envoi gardait l'ANCIEN aperçu
//  (« Treffpunkt 7 Uhr » quand il a écrit 8 Uhr).
//  Clé neuve AUS chat:bearbeitung_glocke_1121 (lue === true) : les cloches du
//  message sont relancées AUX MÊMES IDS avec le nouveau texte, en tâche de fond.
//  Portes réelles, magasin en mémoire (DEMO), cloches relues par meldungenVomTyp.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { chatRepository } from "../../modules/chat/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { CHAT_NACHRICHT_TYP } from "../../modules/notifications/ereignisse.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const K = "chat:bearbeitung_glocke_1121";
const schalter = (wert) => _readFromFuerBank(wert === undefined ? {} : { [K]: wert });
const FADEN = "s_bank-n146_b1_t2";
const MICH = "ma-bank-146";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); schalter(undefined);
  setVerlaufAkteur({ name: "Bank", rolle: "Mitarbeiter" });
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

const glocken = async (mid) => (await notificationsRepository.meldungenVomTyp([CHAT_NACHRICHT_TYP]))
  .filter((n) => String(n.id).startsWith(`chat:${FADEN}:`) && String(n.id).includes(`:${mid}:`));
const sendeUndKorrigiere = async () => {
  const r = await chatRepository.senden(FADEN, { text: "Treffpunkt 7 Uhr am Tor", vonId: MICH, vonName: "Bank Eins", baustelle: "Bankstelle" });
  const vorher = await glocken(r.msg.id);
  const e = await chatRepository.nachrichtBearbeiten(FADEN, r.msg.id, { text: "Treffpunkt 8 Uhr am Tor", michId: MICH });
  return { r, vorher, e };
};

describe("n°146 · clé AN : la cloche dit le texte corrigé", () => {
  it("fil de chantier : après ✎, les cloches du message portent le nouveau texte, aux mêmes ids, titre inchangé", async () => {
    schalter("an");
    const { r, vorher, e } = await sendeUndKorrigiere();
    expect(vorher.length).toBeGreaterThan(0);
    expect(vorher.every((n) => n.text.includes("7 Uhr"))).toBe(true);
    expect(e.msg.text).toBe("Treffpunkt 8 Uhr am Tor");
    await vi.waitFor(async () => {
      const nachher = await glocken(r.msg.id);
      expect(nachher.every((n) => n.text.includes("8 Uhr") && !n.text.includes("7 Uhr"))).toBe(true);
    });
    const nachher = await glocken(r.msg.id);
    expect(nachher.map((n) => n.id).sort()).toEqual(vorher.map((n) => n.id).sort());
    expect(nachher.map((n) => n.titel).sort()).toEqual(vorher.map((n) => n.titel).sort());
  });
  it("la correction n'attend pas la porte des cloches (elle ne répond jamais) : la main revient tout de suite", async () => {
    schalter("an");
    const r = await chatRepository.senden(FADEN, { text: "Treffpunkt 7 Uhr", vonId: MICH, vonName: "Bank Eins", baustelle: "Bankstelle" });
    const nie = new Promise(() => {});
    vi.spyOn(notificationsRepository, "meldungenVomTyp").mockReturnValue(nie);
    vi.spyOn(notificationsRepository, "sendeAlle").mockReturnValue(nie);
    const z = await Promise.race([
      chatRepository.nachrichtBearbeiten(FADEN, r.msg.id, { text: "Treffpunkt 8 Uhr", michId: MICH }),
      new Promise((ok) => setTimeout(() => ok("HAENGT"), 1500)),
    ]);
    expect(z).not.toBe("HAENGT");
    expect(z.msg.text).toBe("Treffpunkt 8 Uhr");
  });
  it("l'auteur ne LIT pas les cloches posées chez la Disposition (Mitarbeiter) : elles sont rebâties aux mêmes ids, nouveau texte", async () => {
    schalter("an");
    const r = await chatRepository.senden(FADEN, { text: "Treffpunkt 7 Uhr am Tor", vonId: MICH, vonName: "Bank Eins", baustelle: "Bankstelle" });
    const vorher = await glocken(r.msg.id);
    vi.spyOn(notificationsRepository, "meldungenVomTyp").mockResolvedValue([]);   // ce que lit un Mitarbeiter : ses propres cloches seulement
    const senden = vi.spyOn(notificationsRepository, "sendeAlle");
    await chatRepository.nachrichtBearbeiten(FADEN, r.msg.id, { text: "Treffpunkt 8 Uhr am Tor", michId: MICH });
    await vi.waitFor(() => expect(senden).toHaveBeenCalled());
    const lot = senden.mock.calls.at(-1)[0];
    expect(lot.map((n) => n.id).sort()).toEqual(vorher.map((n) => n.id).sort());
    expect(lot.every((n) => n.text === "Bank Eins: Treffpunkt 8 Uhr am Tor")).toBe(true);
  });
  it("une correction refusée ou sans changement ne relance rien", async () => {
    schalter("an");
    const r = await chatRepository.senden(FADEN, { text: "Treffpunkt 7 Uhr", vonId: MICH, vonName: "Bank Eins", baustelle: "Bankstelle" });
    const senden = vi.spyOn(notificationsRepository, "sendeAlle");
    await chatRepository.nachrichtBearbeiten(FADEN, r.msg.id, { text: "Treffpunkt 7 Uhr", michId: MICH });
    await chatRepository.nachrichtBearbeiten(FADEN, r.msg.id, { text: "Fremd", michId: "ma-fremd" });
    await new Promise((ok) => setTimeout(ok, 50));
    expect(senden).not.toHaveBeenCalled();
  });
});

describe("n°146 · témoin des cartes : tout sauf true = AUS = la prod", () => {
  for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`clé = ${JSON.stringify(v)} : la cloche garde l'ancien aperçu, aucune relance`, async () => {
      schalter(v);
      const senden = vi.spyOn(notificationsRepository, "sendeAlle");
      const { r } = await sendeUndKorrigiere();
      const n0 = senden.mock.calls.length;
      await new Promise((ok) => setTimeout(ok, 50));
      expect(senden.mock.calls.length).toBe(n0);
      expect((await glocken(r.msg.id)).every((n) => n.text.includes("7 Uhr"))).toBe(true);
    });
  }
});
