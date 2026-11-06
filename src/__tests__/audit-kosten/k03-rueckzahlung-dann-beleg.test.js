// AUDIT-KOSTEN K03 — Rückzahlung « zurückgezahlt » (avance entière rendue), puis le Tankbeleg arrive :
// une tankbeleg_differenz s'ajoute alors que l'homme a déjà tout rendu.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-test", name: "Test Fahrer" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("K03 Rückzahlung erledigt × später eingereichter Beleg", () => {
  it("50 € versés et rendus en entier : un Beleg tardif ne doit créer aucune dette", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KF" });
    const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
    const rz = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: MA.id, maName: MA.name, betrag: 50, grund: "Schicht storniert", bearbeiter: "KF" });
    await kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt", bearbeiter: "KF" });
    let refus = null;
    try { await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-spaet", belegBetrag: 40 }); }
    catch (e) { refus = e.message; }
    const saldo = (await kraftstoffRepository.uebersicht(MA.id)).saldo;
    expect(saldo, `ROUGE si dette : saldo=${saldo} refus=${refus}`).toBe(0);
  });
});
