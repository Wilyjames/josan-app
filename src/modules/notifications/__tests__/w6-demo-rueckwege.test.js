// ============================================================
//  05.11.2026 (W6, gestes refusés) — LES DEUX RETOURS DE LA CLOCHE EN DÉMO.
//
//  En démo, « alles gelesen » et « ablehnen » écrivaient la cloche de démo
//  (mémoire), mais leurs deux retours (`letzteLesemarkierungZuruecknehmen`,
//  `ablehnungGrundKorrigieren`) partaient au KV : la démo refusait de défaire
//  ce qu'elle venait de faire. Course 8 du Gate Sweep : 8 cellules sans
//  écriture (« Keine Lesemarkierung zum Zurücknehmen », « Diese Meldung wurde
//  nicht abgelehnt »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../repository.js";

const WHO = { art: "dispo", drole: "einsatzleiter" };

afterEach(() => { setVerlaufAkteur(null); setDemo(false); });
beforeEach(() => {
  setVerlaufAkteur({ name: "Test", drole: "einsatzleiter" });
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("démo · le lot « alles gelesen » se rend", () => {
  it("vider la cloche puis ↩ : les avis non lus redeviennent non lus, une fois", async () => {
    const vor = (await notificationsRepository.list(WHO)).filter((n) => !n.gelesen_am).map((n) => n.id);
    expect(vor.length).toBeGreaterThan(0);
    await notificationsRepository.markAlleGelesen(WHO);
    expect((await notificationsRepository.list(WHO)).filter((n) => !n.gelesen_am)).toHaveLength(0);
    const r = await notificationsRepository.letzteLesemarkierungZuruecknehmen(WHO, { grund: "aus Versehen" });
    expect(r.anzahl).toBe(vor.length);
    const nach = (await notificationsRepository.list(WHO)).filter((n) => !n.gelesen_am).map((n) => n.id);
    expect(nach.sort()).toEqual([...vor].sort());
    await expect(notificationsRepository.letzteLesemarkierungZuruecknehmen(WHO, { grund: "nochmal" }))
      .rejects.toThrow("Diese Lesemarkierung wurde bereits zurückgenommen");
  });
  it("sans lot, le retour refuse en le disant", async () => {
    await expect(notificationsRepository.letzteLesemarkierungZuruecknehmen(WHO, { grund: "x" }))
      .rejects.toThrow("Keine Lesemarkierung zum Zurücknehmen");
  });
});

describe("démo · le motif d'un refus se corrige", () => {
  it("refuser puis corriger la phrase : la cloche porte le nouveau motif", async () => {
    const n = (await notificationsRepository.list(WHO))[0];
    await notificationsRepository.ablehnen(WHO, n.id, "falscher Tag");
    await notificationsRepository.ablehnungGrundKorrigieren(WHO, n.id, { neuerGrund: "Arzttermin", grund: "Tippfehler" });
    const z = (await notificationsRepository.list(WHO)).find((x) => x.id === n.id);
    expect(z.ablehnung_grund).toBe("Arzttermin");
  });
  it("un avis jamais refusé ne se corrige pas", async () => {
    const n = (await notificationsRepository.list(WHO))[0];
    await expect(notificationsRepository.ablehnungGrundKorrigieren(WHO, n.id, { neuerGrund: "a", grund: "b" }))
      .rejects.toThrow("Diese Meldung wurde nicht abgelehnt");
  });
});
