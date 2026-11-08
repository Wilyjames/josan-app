// AUDIT-KOSTEN K03b (contre-relecture de kosten-k02) — Rückzahlung de 50 € réclamée (OFFEN),
// Beleg tardif 40 € déposé, puis l'homme rend les 50 € : il ne doit rien de plus.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-test", name: "Test Fahrer" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

async function vorschuss() {
  const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "KF" });
  const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
  return { a, tx };
}

describe("K03b / K02b", () => {
  it("Rückzahlung offen → Beleg tardif → Rückzahlung soldée : saldo 0, ou somme rendue réduite", async () => {
    const { a, tx } = await vorschuss();
    const rz = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: MA.id, maName: MA.name, betrag: 50, grund: "Schicht storniert", bearbeiter: "KF" });
    let refus = null;
    try { await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-spaet", belegBetrag: 40 }); } catch (e) { refus = e.message; }
    await kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt", bearbeiter: "KF" });
    const saldo = (await kraftstoffRepository.uebersicht(MA.id)).saldo;
    // l'homme a rendu 50 € sur 50 € reçus : toute dette restante est en trop
    expect(saldo, `ROUGE si dette : saldo=${saldo} refus=${refus}`).toBe(0);
  });
  it("Beleg 40 € déposé, fehlendes Geld (rest 40), puis Nachreichen +5 € : la dette ne dépasse pas 50 €", async () => {
    const { tx } = await vorschuss();
    await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f1", belegBetrag: 40 });
    await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "Schicht entfallen" }, "KF", "kraftstoff");
    let refus = null;
    try { await kraftstoffRepository.belegErgaenzen({ transaktionId: tx.id, dateiId: "f2", belegBetrag: 5 }, "MA"); } catch (e) { refus = e.message; }
    const saldo = (await kraftstoffRepository.uebersicht(MA.id)).saldo;
    expect(saldo >= -50, `ROUGE si < -50 : saldo=${saldo} refus=${refus}`).toBe(true);
  });
});
