// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF, DÉFAUT 3 — LA FREIGABE CORRIGÉE À LA
//  BAISSE APRÈS LE VERSEMENT FAISAIT DISPARAÎTRE L'ÉCART.
//
//  Le scénario : 50 € libérés et versés, puis `freigabeKorrigieren` à 30 €.
//  La porte réécrivait le montant de la transaction (30) et le Beleg
//  attendu (30) sans aucun mouvement de compte. Le Mitarbeiter dépose un
//  Beleg de 30 € : écart 0, saldo 0 — et les 20 € qu'il a reçus en trop
//  n'existent plus nulle part. La correction pose désormais la différence
//  au Kraftstoff-Konto (saldo −20 : dus par le Mitarbeiter). Remonter
//  ensuite le montant reprend d'abord cette dette, sans verser deux fois.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { saldoAus } from "../logic.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

async function versandt(betrag = 50) {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Lili", status: "eingereicht", betragVorschlag: betrag }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
  return (await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: betrag, notiz: "ok", bearbeiter: "KM" })).transaktionId;
}
const saldo = async () => saldoAus(((await sGet(FUELREQ_KEY, {})).bewegungen || []).filter((b) => b.maId === "m1"));
const korrigiere = (betragNeu) => kraftstoffRepository.freigabeKorrigieren({ anfrageId: "a1", betragNeu,
  grund: "kürzere Route", bearbeiter: "KM", rolle: "kraftstoff" });

describe("Défaut 3 · freigabeKorrigieren à la baisse après versement", () => {
  it("50 versés, corrigé à 30, Beleg 30 : le saldo dit +20 dus par le Mitarbeiter (−20 au compte)", async () => {
    const txId = await versandt(50);
    await korrigiere(30);
    expect(await saldo(), "la correction pose l'écart au compte").toBe(-20);
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: txId, dateiId: "d1", belegBetrag: 30 });
    expect(await saldo(), "le Beleg juste ne l'efface pas").toBe(-20);
  });

  it("remonter ensuite à 50 reprend la dette au lieu de compter un second versement", async () => {
    await versandt(50);
    await korrigiere(30);
    await korrigiere(50);
    expect(await saldo()).toBe(0);
  });

  it("à la hausse sans dette antérieure : le versement suit, aucun mouvement (S71 inchangé)", async () => {
    await versandt(30);
    await korrigiere(33.5);
    expect(((await sGet(FUELREQ_KEY, {})).bewegungen || [])).toHaveLength(0);
  });
});
