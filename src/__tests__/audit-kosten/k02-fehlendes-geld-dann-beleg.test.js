// AUDIT-KOSTEN K02 — « fehlendes Geld » gebucht, danach kommt der Tankbeleg doch :
// la dette est comptée deux fois (storno_vorschuss + tankbeleg_differenz).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-test", name: "Test Fahrer" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("K02 fehlendes Geld × später eingereichter Beleg", () => {
  it("50 € versés, Beleg 40 € arrivé après « fehlendes Geld » : la dette doit rester ≤ 50 €", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KF" });
    const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
    const bw = await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "kein Beleg, kein Geld zurück" }, "KF", "kraftstoff");
    expect(bw.betrag).toBe(-50);
    let refus = null;
    try {
      await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-spaet", belegBetrag: 40 });
    } catch (e) { refus = e.message; }
    const saldo = (await kraftstoffRepository.uebersicht(MA.id)).saldo;
    // Attendu : soit le dépôt est refusé (saldo -50), soit la dette retombe à -10. Jamais -60.
    expect(refus || saldo, `saldo=${saldo} refus=${refus}`).not.toBe(-60);
    expect(saldo >= -50, `ROUGE si saldo < -50 : l'homme doit plus qu'il n'a reçu (saldo=${saldo})`).toBe(true);
  });
});
