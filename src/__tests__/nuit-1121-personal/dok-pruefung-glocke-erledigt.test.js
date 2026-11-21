// ============================================================
//  Nuit 21.11 · M8.personal — « DOKUMENT UNGÜLTIG » SE SOLDE QUAND LE VERDICT EST REPRIS.
//
//  Circuit : la Verwaltung contrôle une pièce d'un Mitarbeiter
//  (`verwaltungRepository.dokumentPruefen`). « unklar » / « ungültig » sonne chez
//  lui : cloche `dok-pruefung:<dokId>`, wichtig, « Dokument ungültig » + le motif.
//  La Verwaltung reprend son verdict (erreur de clic, pièce éclaircie au
//  téléphone) : « geprüft ». Son profil dit alors « geprüft » en vert — et la
//  cloche « Dokument ungültig » restait, avec le motif d'un refus qui n'existe plus.
//  §11.1 de la maison : « la notification disparaît quand le problème est résolu ».
//  Clé neuve AUS `verwaltung:pruefung_glocke_erledigt_1121`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verwaltungRepository as V } from "../../modules/verwaltung/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const KEY = "verwaltung:pruefung_glocke_erledigt_1121";
const MA = "m01";
const schalter = (wert) => _readFromFuerBank(wert == null ? {} : { [KEY]: wert });
// Banc à la PORTE : la cloche d'une pièce ne vit que dans la table (jamais dans la copie KV,
// notifications/repository.js l.906) — le monde en mémoire ne la garde pas. On observe donc
// ce que `dokumentPruefen` demande à la porte des cloches : poser (`sende`) et retirer.
const tuer = () => vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockResolvedValue({ entfernt: 1 });
const gesendet = () => vi.spyOn(notificationsRepository, "sende");
const ruhe = () => new Promise((r) => setTimeout(r, 60));
const stueck = async (name, ma = MA) => {
  const t = await V.dokumentTypSpeichern({ name, kategorie: "qualifikation", pflicht: false });
  return V.dokumentSpeichern({ mitarbeiterId: ma, typId: t.id, ausgestelltAm: "2026-11-01", ablaufAm: "2027-11-01" });
};

beforeEach(() => { schalter("an"); setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Bank", rolle: "verwaltung" }); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("verwaltung · le verdict repris solde la cloche du refus", () => {
  it("« ungültig » puis « geprüft » : la cloche du refus est retirée — celle-là seule", async () => {
    const a = await stueck("Bank-Stück A n1121"), b = await stueck("Bank-Stück B n1121");
    const s = gesendet(), z = tuer();
    await V.dokumentPruefen({ id: a.id, status: "ungueltig", akteur: "Bank", notiz: "Seite fehlt" });
    await V.dokumentPruefen({ id: b.id, status: "unklar", akteur: "Bank", notiz: "unleserlich" });
    expect(s.mock.calls.map((c) => c[0] && c[0].id).filter((id) => /^dok-pruefung:/.test(String(id))).sort()).toEqual([`dok-pruefung:${a.id}`, `dok-pruefung:${b.id}`].sort());
    await ruhe();
    expect(z, "un refus ne retire rien").not.toHaveBeenCalled();
    await V.dokumentPruefen({ id: a.id, status: "geprueft", akteur: "Bank" });
    await vi.waitFor(() => expect(z).toHaveBeenCalledTimes(1));
    expect(z).toHaveBeenCalledWith([`dok-pruefung:${a.id}`]);
  });

  it("« unklar » puis « ungültig » : le refus tient, rien n'est retiré ; « geprüft » d'emblée : rien à retirer", async () => {
    const a = await stueck("Bank-Stück C n1121"), b = await stueck("Bank-Stück C2 n1121");
    const z = tuer();
    await V.dokumentPruefen({ id: a.id, status: "unklar", akteur: "Bank", notiz: "unleserlich" });
    await V.dokumentPruefen({ id: a.id, status: "ungueltig", akteur: "Bank", notiz: "abgelaufen" });
    await V.dokumentPruefen({ id: b.id, status: "geprueft", akteur: "Bank" });
    await ruhe();
    expect(z).not.toHaveBeenCalled();
  });

  it("HORS LIGNE : la porte des cloches ne répond jamais — le contrôle rend la main, le verdict est écrit", async () => {
    const a = await stueck("Bank-Stück D n1121");
    await V.dokumentPruefen({ id: a.id, status: "ungueltig", akteur: "Bank", notiz: "Seite fehlt" });
    const z = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
    const r = await Promise.race([
      V.dokumentPruefen({ id: a.id, status: "geprueft", akteur: "Bank" }),
      new Promise((ok) => setTimeout(() => ok("HAENGT"), 1500)),
    ]);
    expect(r).not.toBe("HAENGT");
    expect(r && r.status).toBe("geprueft");
    expect(z).toHaveBeenCalledWith([`dok-pruefung:${a.id}`]);
    z.mockRejectedValue(new Error("netz"));
    const b = await stueck("Bank-Stück D2 n1121");
    await V.dokumentPruefen({ id: b.id, status: "unklar", akteur: "Bank", notiz: "?" });
    expect((await V.dokumentPruefen({ id: b.id, status: "geprueft", akteur: "Bank" })).status, "une porte qui lève ne casse pas le contrôle").toBe("geprueft");
    await ruhe();
  });

  it("TÉMOIN — clé AUS (absente, « aus », « ein ») : aujourd'hui, la porte des cloches n'est pas appelée", async () => {
    for (const wert of [null, "aus", "ein"]) {
      schalter(wert);
      const a = await stueck("Bank-Stück E n1121 " + String(wert));
      await V.dokumentPruefen({ id: a.id, status: "ungueltig", akteur: "Bank", notiz: "Seite fehlt" });
      const z = tuer();
      await V.dokumentPruefen({ id: a.id, status: "geprueft", akteur: "Bank" });
      await ruhe();
      expect(z, String(wert)).not.toHaveBeenCalled();
      z.mockRestore();
    }
  });
});
