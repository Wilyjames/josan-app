// AUDIT-KOSTEN K02/K03 — décision de A (06.11) : avance tranchée (« fehlendes Geld »
// ou Rückzahlung erledigt) → le Beleg tardif est GARDÉ, AUCUNE différence n'est posée,
// ni au dépôt, ni au rejeu hors ligne, ni au nachreichen, ni à la Prüfung.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository as K } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-test", name: "Test Fahrer" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
const saldo = async () => (await K.uebersicht(MA.id)).saldo;

async function vorschuss50() {
  const a = await K.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
  await K.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KF" });
  const tx = (await K.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
  return { a, tx };
}

describe("K02/K03 — aucune différence après une avance tranchée", () => {
  it("fehlendes Geld : Beleg gardé, rejeux hors ligne, nachreichen et Prüfung → saldo reste −50", async () => {
    const { tx } = await vorschuss50();
    await K.vorschussFehlend({ transaktionId: tx.id, grund: "kein Beleg" }, "KF", "kraftstoff");
    const r = await K.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40, clientRequestId: "off-1" });
    expect(r.differenz).toBe(0);
    expect(r.beleg.differenzGesperrt).toBe("fehlendes_geld");
    const r2 = await K.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40, clientRequestId: "off-1" });
    expect(r2.schon).toBe(true);
    await expect(K.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-2", belegBetrag: 40, clientRequestId: "off-2" })).rejects.toThrow();
    await K.belegErgaenzen({ transaktionId: tx.id, dateiId: "f-3", belegBetrag: 5 }, "MA");
    expect(await saldo()).toBe(-50);
    await K.belegPruefen({ belegId: r.beleg.id, betragFinal: 30, bearbeiter: "KF", rolle: "kraftstoff" });
    expect(await saldo()).toBe(-50);
  });
  it("Rückzahlung erledigt : Beleg tardif puis Prüfung → saldo 0", async () => {
    const { a, tx } = await vorschuss50();
    const rz = await K.rueckzahlungAnfordern({ anfrageId: a.id, maId: MA.id, maName: MA.name, betrag: 50, grund: "Schicht storniert", bearbeiter: "KF" });
    await K.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt", bearbeiter: "KF" });
    const r = await K.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40 });
    expect(r.beleg.differenzGesperrt).toBe("rueckzahlung_erledigt");
    await K.belegPruefen({ belegId: r.beleg.id, betragFinal: 40, bearbeiter: "KF", rolle: "kraftstoff" });
    expect(await saldo()).toBe(0);
  });
  it("fehlendes Geld contre-passé après le dépôt : la Prüfung rebooke normalement (−10)", async () => {
    const { tx } = await vorschuss50();
    const bw = await K.vorschussFehlend({ transaktionId: tx.id, grund: "kein Beleg" }, "KF", "kraftstoff");
    const r = await K.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40 });
    await K.bewegungStornieren({ bewegungId: bw.id, grund: "Beleg doch da", bearbeiter: "KF", rolle: "kraftstoff" });
    expect(await saldo()).toBe(0);
    await K.belegPruefen({ belegId: r.beleg.id, betragFinal: 40, bearbeiter: "KF", rolle: "kraftstoff" });
    expect(await saldo()).toBe(-10);
  });
  it("Beleg déposé AVANT fehlendes Geld puis Prüfung : la différence déjà posée reste, rien de plus (saldo −50)", async () => {
    const { tx } = await vorschuss50();
    const r = await K.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40 });
    await K.vorschussFehlend({ transaktionId: tx.id, grund: "Rest fehlt" }, "KF", "kraftstoff");
    expect(await saldo()).toBe(-50);
    await K.belegPruefen({ belegId: r.beleg.id, betragFinal: 40, bearbeiter: "KF", rolle: "kraftstoff" });
    expect(await saldo()).toBe(-50);
  });
  it("chemin normal intact : sans décision, Beleg 40 € → −10, Prüfung à 30 € → −20", async () => {
    const { tx } = await vorschuss50();
    const r = await K.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-n", belegBetrag: 40 });
    expect(r.beleg.differenzGesperrt).toBeUndefined();
    expect(await saldo()).toBe(-10);
    await K.belegPruefen({ belegId: r.beleg.id, betragFinal: 30, bearbeiter: "KF", rolle: "kraftstoff" });
    expect(await saldo()).toBe(-20);
  });
});
