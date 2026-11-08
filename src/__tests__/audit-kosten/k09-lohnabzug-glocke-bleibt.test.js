// AUDIT-KOSTEN K09 — la cloche « Lohnabzug prüfen » (dispo:lohn, id ks-lohnabzug:<id>,
// kraftstoff/repository.js:1834-1840) n'est jamais retirée : après confirmation (ou refus),
// la Lohnbuchhaltung garde une demande d'action déjà tranchée.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-test", name: "Test Fahrer" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("K09 cloche Lohnabzug", () => {
  it("après bestaetigen, plus de « Lohnabzug prüfen » ouvert chez la Lohnbuchhaltung", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KF" });
    const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f1", belegBetrag: 40 });
    const vorschlag = await kraftstoffRepository.lohnabzugVorschlagen({ maId: MA.id, maName: MA.name, bearbeiter: "KF" });
    const vorher = (await notificationsRepository.list({ art: "dispo", drole: "lohn" })).filter((n) => n.id === "ks-lohnabzug:" + vorschlag.id);
    expect(vorher.length, "témoin : la cloche est bien partie").toBe(1);
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vorschlag.id, bearbeiter: "Lohn" });
    const nachher = (await notificationsRepository.list({ art: "dispo", drole: "lohn" })).filter((n) => n.id === "ks-lohnabzug:" + vorschlag.id);
    expect(nachher.filter((n) => !n.gelesen_am && !n.erledigt_am && !n.quittiert_am).length, "ROUGE : « Lohnabzug prüfen » reste après la décision").toBe(0);
  });
  it("après ablehnen aussi, la demande quitte la Lohnbuchhaltung", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KF" });
    const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f1", belegBetrag: 40 });
    const vorschlag = await kraftstoffRepository.lohnabzugVorschlagen({ maId: MA.id, maName: MA.name, bearbeiter: "KF" });
    await kraftstoffRepository.lohnabzugAblehnen({ id: vorschlag.id, grund: "nicht diesen Monat", bearbeiter: "Lohn" });
    const nachher = (await notificationsRepository.list({ art: "dispo", drole: "lohn" })).filter((n) => n.id === "ks-lohnabzug:" + vorschlag.id);
    expect(nachher.filter((n) => !n.gelesen_am && !n.erledigt_am && !n.quittiert_am).length).toBe(0);
  });
});
