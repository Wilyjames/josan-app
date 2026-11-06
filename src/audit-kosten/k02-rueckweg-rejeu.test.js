// AUDIT-KOSTEN K02/K03 — la garde de belegEinreichen : rejeu hors ligne refusé,
// et le chemin de retour (contre-passer « fehlendes Geld ») rouvre le dépôt.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { _resetDemo } from "../modules/notifications/repository.js";

const MA = { id: "ma-test", name: "Test Fahrer" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

async function vorschuss50() {
  const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KF" });
  const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
  return { a, tx };
}

describe("K02 garde — rejeu et retour", () => {
  it("un envoi hors ligne rejoué (clientRequestId neuf) après « fehlendes Geld » est refusé avec son motif, saldo −50", async () => {
    const { tx } = await vorschuss50();
    await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "kein Beleg" }, "KF", "kraftstoff");
    for (const crid of ["off-1", "off-1", "off-2"]) {
      await expect(kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-" + crid, belegBetrag: 40, clientRequestId: crid }))
        .rejects.toThrow(/Fehlendes Geld/);
    }
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo).toBe(-50);
  });
  it("« fehlendes Geld » contre-passé : le Beleg est de nouveau accepté, dette = −diff seulement", async () => {
    const { tx } = await vorschuss50();
    const bw = await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "kein Beleg" }, "KF", "kraftstoff");
    await kraftstoffRepository.bewegungStornieren({ bewegungId: bw.id, grund: "Beleg doch da", bearbeiter: "KF", rolle: "kraftstoff" });
    const r = await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-ok", belegBetrag: 40 });
    expect(r.differenz).toBe(-10);
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo).toBe(-10);
  });
  it("chemin normal intact : sans décision, le Beleg de 40 € pose −10", async () => {
    const { tx } = await vorschuss50();
    await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-n", belegBetrag: 40 });
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo).toBe(-10);
  });
});
