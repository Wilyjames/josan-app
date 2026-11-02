// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF, DÉFAUT 1 — L'ARGENT MANQUANT COMPTAIT
//  DEUX FOIS L'ÉCART DU BELEG.
//
//  Le scénario : 50 € versés, Tankbeleg de 30 € déposé (le dépôt porte
//  −20 € au Kraftstoff-Konto, `tankbeleg_differenz`), puis la Schicht est
//  stornée. Le Leitstand réclame la Rückzahlung, le Mitarbeiter ne rend
//  rien, et le Tank-Manager clique « nicht zurückgezahlt → fehlendes
//  Geld ». `vorschussFehlend` posait −50 € PAR-DESSUS les −20 € déjà au
//  compte : saldo −70 € pour 50 € reçus. La dette totale ne peut pas
//  dépasser ce que l'homme a reçu : la porte n'écrit que le RESTE
//  (−tx.betrag − verbuchtDifferenz), et `rueckzahlungsFaelle` réclame ce
//  même reste, pas la totalité.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { saldoAus, rueckzahlungsFaelle } from "../logic.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const TAG = "05.10-11.10";
async function versandUndBeleg() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Lili", status: "eingereicht", betragVorschlag: 50,
      schichtId: `${TAG}_0_2_0`, schichtInfo: { baustelle: "Speyer Bf", datum: "07.10.26" } }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
  const r = await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
  await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: r.transaktionId, dateiId: "d1", belegBetrag: 30 });
  return r.transaktionId;
}
const saldo = async () => saldoAus(((await sGet(FUELREQ_KEY, {})).bewegungen || []).filter((b) => b.maId === "m1"));

describe("Défaut 1 · fehlendes Geld après un Beleg partiel", () => {
  it("50 versés, Beleg 30, Schicht stornée, nicht zurückgezahlt : la dette totale vaut 50, pas 70", async () => {
    const txId = await versandUndBeleg();
    expect(await saldo(), "le dépôt a porté l'écart").toBe(-20);
    const bw = await kraftstoffRepository.vorschussFehlend({ transaktionId: txId, grund: "Schicht storniert, nichts zurück" }, "KM", "kraftstoff");
    expect(bw.betrag, "seul le reste s'écrit").toBe(-30);
    expect(await saldo(), "la dette ne dépasse pas l'argent reçu").toBe(-50);
  });

  it("rueckzahlungsFaelle réclame le reste (30), pas la totalité déjà en partie au compte", async () => {
    const txId = await versandUndBeleg();
    const lt = await kraftstoffRepository.leitstand();
    const tage = Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", status: "Storniert" }));
    const w = { tag: TAG, blocks: [{ titles: ["Speyer Bf"], days: tage,
      pers: [{ perDay: Array.from({ length: 7 }, () => ({ gemeldet: "Lili" })) }] }] };
    const f = rueckzahlungsFaelle({ anfragen: lt.anfragen, weeks: [w], rueckzahlungen: [] });
    expect(f).toHaveLength(1);
    expect(f[0].anfrage.transaktion.id).toBe(txId);
    expect(f[0].betrag).toBe(30);
  });
});
