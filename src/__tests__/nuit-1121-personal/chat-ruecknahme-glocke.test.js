// ============================================================
//  Nuit 21.11 · M8.personal — UNE NACHRICHT ZURÜCKGENOMMEN NE RESTE PAS DANS LA CLOCHE.
//
//  Circuit : le Mitarbeiter écrit sur le fil du chantier → la cloche « Neue
//  Nachricht: … » sonne chez les profils de la Disposition, avec l'APERÇU du
//  texte. Il retire son message dans la fenêtre des 30 minutes (motif exigé) :
//  la bulle est vidée « pour TOUS ceux qui lisent le fil » (repository.js,
//  `zuruecknehmenEntscheid`). La cloche, elle, gardait le texte retiré, ouverte,
//  au niveau « wichtig » — et son clic menait à une bulle vide.
//
//  Ce banc joue les portes réelles sur le magasin en mémoire (DEMO) et relit
//  les cloches par `meldungenVomTyp`, le lecteur que le fil emploie lui-même.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { chatRepository } from "../../modules/chat/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { CHAT_NACHRICHT_TYP } from "../../modules/notifications/ereignisse.js";
import { direktKonvId } from "../../modules/chat/logic.js";
import { nachrichtGlockenIds, RUECKNAHME_GLOCKE, ruecknahmeGlockeAn } from "../../modules/chat/ruecknahmeGlocken.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const schalter = (wert) => _readFromFuerBank(wert == null ? {} : { [RUECKNAHME_GLOCKE]: wert });

const FADEN = "s_bank-n1121_b1_t2";
const MICH = "ma-bank-1";

beforeEach(() => {
  schalter("an");
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Bank", rolle: "Mitarbeiter" });
});

const glocken = async () => (await notificationsRepository.meldungenVomTyp([CHAT_NACHRICHT_TYP]))
  .filter((n) => String(n.id).startsWith(`chat:${FADEN}:`));

afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("chat · le retrait n'attend pas la porte des cloches (hors ligne, réseau mort)", () => {
  it("la porte des cloches ne répond JAMAIS : le retrait rend la main tout de suite, bulle vidée, sans message interne", async () => {
    const r = await chatRepository.senden(FADEN, { text: "Im Tunnel geschrieben", vonId: MICH, vonName: "Bank Eins" });
    const nie = new Promise(() => {});
    const lesen = vi.spyOn(notificationsRepository, "meldungenVomTyp").mockReturnValue(nie);
    const weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockReturnValue(nie);
    const t0 = Date.now();
    const z = await Promise.race([
      chatRepository.nachrichtZuruecknehmen(FADEN, r.msg.id, { michId: MICH, grund: "Tippfehler" }),
      new Promise((ok) => setTimeout(() => ok("HAENGT"), 1500)),
    ]);
    expect(z, "le geste ne dépend pas d'un appel annexe").not.toBe("HAENGT");
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(z.msg.zurueckgezogen).toBe(true);
    expect(z.verboten).toBeUndefined();
    await vi.waitFor(() => expect(lesen).toHaveBeenCalled());        // la purge est bien partie, derrière
    expect(weg).not.toHaveBeenCalled();                             // …et attend toujours sa lecture
  });

  it("la porte des cloches LÈVE (hors ligne) : le retrait réussit quand même, rien ne remonte", async () => {
    const r = await chatRepository.senden(FADEN, { text: "Ohne Netz", vonId: MICH, vonName: "Bank Eins" });
    vi.spyOn(notificationsRepository, "meldungenVomTyp").mockRejectedValue(new TypeError("Failed to fetch"));
    vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockRejectedValue(new TypeError("Failed to fetch"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const z = await chatRepository.nachrichtZuruecknehmen(FADEN, r.msg.id, { michId: MICH, grund: "Tippfehler" });
    expect(z.msg.zurueckgezogen).toBe(true);
    await vi.waitFor(() => expect(warn).toHaveBeenCalled());        // dit au journal du navigateur, pas à l'écran
  });
});

describe("chat · une Nachricht retirée retire ses cloches", () => {
  it("fil de chantier : après « zurücknehmen », plus aucune cloche ne porte le texte retiré", async () => {
    const r = await chatRepository.senden(FADEN, { text: "Falsche Angabe, bitte nicht beachten", vonId: MICH, vonName: "Bank Eins", baustelle: "Bankstelle" });
    expect(r.msg && r.msg.id).toBeTruthy();
    const vorher = await glocken();
    expect(vorher.length).toBeGreaterThan(0);                       // la Disposition a été prévenue
    expect(vorher.every((n) => n.text.includes("Falsche Angabe"))).toBe(true);

    const z = await chatRepository.nachrichtZuruecknehmen(FADEN, r.msg.id, { michId: MICH, grund: "Tippfehler" });
    expect(z.msg && z.msg.zurueckgezogen).toBe(true);
    expect(z.msg.text).toBe("");                                    // la bulle est vidée…

    await vi.waitFor(async () => {                                 // la purge part en tâche de fond
      const nachher = await glocken();
      expect(nachher.filter((n) => n.text.includes("Falsche Angabe"))).toEqual([]);   // …et la cloche ne la raconte plus
      expect(nachher).toEqual([]);
    });
  });

  it("le retrait ne touche QUE les cloches de CE message : un autre message du même fil garde les siennes", async () => {
    const a = await chatRepository.senden(FADEN, { text: "Erste Nachricht bleibt", vonId: MICH, vonName: "Bank Eins" });
    const b = await chatRepository.senden(FADEN, { text: "Zweite wird entfernt", vonId: MICH, vonName: "Bank Eins" });
    const z = await chatRepository.nachrichtZuruecknehmen(FADEN, b.msg.id, { michId: MICH, grund: "doppelt" });
    expect(z.msg.zurueckgezogen).toBe(true);
    await vi.waitFor(async () => {
      const rest = await glocken();
      expect(rest.length).toBeGreaterThan(0);
      expect(rest.every((n) => n.id.startsWith(`chat:${FADEN}:${a.msg.id}:`))).toBe(true);
    });
  });

  it("un retrait REFUSÉ (sans motif) ne retire aucune cloche", async () => {
    const r = await chatRepository.senden(FADEN, { text: "Bleibt stehen", vonId: MICH, vonName: "Bank Eins" });
    const avant = (await glocken()).length;
    const z = await chatRepository.nachrichtZuruecknehmen(FADEN, r.msg.id, { michId: MICH, grund: "" });
    expect(z.verboten).toBe("grund");
    await new Promise((r) => setTimeout(r, 50));
    expect((await glocken()).length).toBe(avant);
  });

  // Un Mitarbeiter ne LIT pas les cloches posées chez les autres (`glocke_meldungen` : les siennes seulement).
  // Les ids se recalculent donc par la fabrique de l'envoi : ils doivent être EXACTEMENT ceux que `senden` a posés.
  it("les ids recalculés sont ceux que l'envoi a posés (fil de chantier et fil privé)", async () => {
    const r = await chatRepository.senden(FADEN, { text: "Zum Abgleich", vonId: MICH, vonName: "Bank Eins" });
    const gesetzt = (await glocken()).map((n) => n.id).sort();
    expect(nachrichtGlockenIds(FADEN, r.msg, { schreibRechte: null }).sort()).toEqual(gesetzt);

    const sd = [{ id: "ma-a", name: "Anna Bank" }, { id: "ma-b", name: "Bert Bank" }];
    const privat = direktKonvId("s1", "Anna Bank", "Bert Bank");
    const ids = nachrichtGlockenIds(privat, { id: "c-1", vonId: "ma-a", vonName: "Anna Bank" }, { mitarbeiter: sd });
    expect(ids).toEqual([`chat:${privat}:c-1:ma:ma-b`]);   // le collègue d'en face, jamais l'émetteur
  });

  it("sans message retiré (ou sans id), rien n'est calculé", () => {
    expect(nachrichtGlockenIds(FADEN, null)).toEqual([]);
    expect(nachrichtGlockenIds("", { id: "c-1" })).toEqual([]);
  });
});

describe("chat · TÉMOIN de la clé chat:ruecknahme_glocke_1121", () => {
  it("clé AUS (absente, « aus », « ein ») : aujourd'hui — le retrait vide la bulle, la porte des cloches n'est pas touchée, la cloche reste", async () => {
    for (const wert of [null, "aus", "ein"]) {
      schalter(wert);
      expect(ruecknahmeGlockeAn(), String(wert)).toBe(false);
      const r = await chatRepository.senden(FADEN, { text: "Zeuge " + String(wert), vonId: MICH, vonName: "Bank Eins", baustelle: "Bankstelle" });
      const vorher = (await glocken()).filter((n) => String(n.id).includes(`:${r.msg.id}:`)).map((n) => n.id).sort();
      expect(vorher.length).toBeGreaterThan(0);
      const lesen = vi.spyOn(notificationsRepository, "meldungenVomTyp"), weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
      const z = await chatRepository.nachrichtZuruecknehmen(FADEN, r.msg.id, { michId: MICH, grund: "Tippfehler" });
      expect(z.msg && z.msg.zurueckgezogen).toBe(true);
      await new Promise((ok) => setTimeout(ok, 80));
      expect(lesen, String(wert)).not.toHaveBeenCalled();
      expect(weg, String(wert)).not.toHaveBeenCalled();
      lesen.mockRestore(); weg.mockRestore();
      expect((await glocken()).filter((n) => String(n.id).includes(`:${r.msg.id}:`)).map((n) => n.id).sort()).toEqual(vorher);
    }
  });
});
