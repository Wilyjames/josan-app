// ============================================================
//  Nuit 21.11 · M8.personal — LA PIÈCE RESTAURÉE RETIRE « AUS DEINER PERSONALAKTE ENTFERNT ».
//
//  Circuit : la Verwaltung retire une pièce du dossier d'un Mitarbeiter
//  (`dokumentLoeschen`, motif obligatoire) → cloche chez LUI, wichtig :
//  « Dokument aus deiner Personalakte entfernt · <type> · durch <qui> · <motif> »
//  (id `dokument-geloescht:<dokId>`). La Verwaltung revient sur son geste
//  (`dokumentWiederherstellen`, Papierkorb) : la pièce est de nouveau au
//  dossier — seule `dispo:verwaltung` l'apprend. Chez le Mitarbeiter la cloche
//  « entfernt » restait : il croit sa pièce partie.
//  §11.1 de la maison : « la notification disparaît quand le problème est résolu ».
//  Clé neuve AUS `verwaltung:wiederhergestellt_glocke_1121`.
//  Banc à la PORTE (espions) : la cloche d'une pièce ne vit que dans la table
//  (notifications/repository.js l.906), le monde en mémoire ne la garde pas.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verwaltungRepository as V, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const KEY = "verwaltung:wiederhergestellt_glocke_1121";
const MA = "m01";
const schalter = (wert) => _readFromFuerBank(wert == null ? {} : { [KEY]: wert });
const ruhe = () => new Promise((r) => setTimeout(r, 60));
const stueck = async (name) => {
  const t = await V.dokumentTypSpeichern({ name, kategorie: "qualifikation", pflicht: false });
  return V.dokumentSpeichern({ mitarbeiterId: MA, typId: t.id, ausgestelltAm: "2026-11-01", ablaufAm: "2027-11-01" });
};
const zurueck = (id) => V.dokumentWiederherstellen({ id, grund: "Irrtum, falsches Dokument entfernt", akteur: "Bank", drole: "verwaltung" });
const lebt = async (id) => ((await sGet(VERWALTUNG_KEY, {})).maDokumente || []).some((d) => d.id === id && !d.deletedAt);

beforeEach(() => { schalter("an"); setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Bank", rolle: "verwaltung" }); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("verwaltung · la pièce restaurée solde la cloche « entfernt »", () => {
  it("retirer puis restaurer : la cloche « entfernt » de CETTE pièce est retirée, celle-là seule", async () => {
    const a = await stueck("Bank-Stück R1 n1121"), b = await stueck("Bank-Stück R2 n1121");
    const s = vi.spyOn(notificationsRepository, "sende"), z = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockResolvedValue({ entfernt: 1 });
    await V.dokumentLoeschen(a.id, { akteur: "Bank", grund: "doppelt" });
    await V.dokumentLoeschen(b.id, { akteur: "Bank", grund: "doppelt" });
    expect(s.mock.calls.map((c) => c[0] && c[0].id).filter((id) => /^dokument-geloescht:/.test(String(id))).sort()).toEqual([`dokument-geloescht:${a.id}`, `dokument-geloescht:${b.id}`].sort());
    await ruhe();
    expect(z, "retirer une pièce ne retire aucune cloche").not.toHaveBeenCalled();
    await zurueck(a.id);
    expect(await lebt(a.id)).toBe(true);
    await vi.waitFor(() => expect(z).toHaveBeenCalledTimes(1));
    expect(z).toHaveBeenCalledWith([`dokument-geloescht:${a.id}`]);
  });

  it("HORS LIGNE : la porte des cloches ne répond jamais, puis lève — la restauration rend la main, la pièce est revenue", async () => {
    const a = await stueck("Bank-Stück R3 n1121"), b = await stueck("Bank-Stück R4 n1121");
    await V.dokumentLoeschen(a.id, { akteur: "Bank", grund: "doppelt" });
    await V.dokumentLoeschen(b.id, { akteur: "Bank", grund: "doppelt" });
    const z = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
    const r = await Promise.race([zurueck(a.id), new Promise((ok) => setTimeout(() => ok("HAENGT"), 1500))]);
    expect(r).not.toBe("HAENGT");
    expect(await lebt(a.id)).toBe(true);
    expect(z).toHaveBeenCalledWith([`dokument-geloescht:${a.id}`]);
    z.mockRejectedValue(new Error("netz"));
    await zurueck(b.id);
    expect(await lebt(b.id), "une porte qui lève ne casse pas la restauration").toBe(true);
    await ruhe();
  });

  it("TÉMOIN — clé AUS (absente, « aus », « ein ») : aujourd'hui, la porte des cloches n'est pas appelée", async () => {
    for (const wert of [null, "aus", "ein"]) {
      schalter(wert);
      const a = await stueck("Bank-Stück R5 n1121 " + String(wert));
      await V.dokumentLoeschen(a.id, { akteur: "Bank", grund: "doppelt" });
      const z = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockResolvedValue({ entfernt: 1 });
      await zurueck(a.id);
      await ruhe();
      expect(await lebt(a.id)).toBe(true);
      expect(z, String(wert)).not.toHaveBeenCalled();
      z.mockRestore();
    }
  });
});
