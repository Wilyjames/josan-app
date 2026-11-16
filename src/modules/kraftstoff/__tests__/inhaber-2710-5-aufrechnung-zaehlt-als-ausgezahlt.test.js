// ============================================================
//  27.10.2026 — FACHFRAGE ENTSCHIEDEN (Koordinator, rechnerisch eindeutig) :
//  die bei der Freigabe aufgerechnete Altschuld zählt als AUSGEZAHLT. Die
//  Belegdifferenz aufs Kraftstoff-Konto vergleicht den Beleg also mit dem
//  FREIGEGEBENEN Betrag — wie die Statistik —, nicht mit dem bar Gesendeten.
//
//  Der Fall : 50 € freigegeben, 10 € aufgerechnet, 40 € bar, Beleg 40 € →
//  der Mitarbeiter schuldet 10 €. Vorher : 0 € (Beleg = Bargeld).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { belegBasis, verbuchteBelegDifferenz } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const saldo = async () => (await kraftstoffRepository.uebersicht(ANNA.id)).saldo;

async function mitAufrechnung(schuld = 10) {
  const a = await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name,
    zielAdresse: "Speyer", betragVorschlag: 50 });
  const S = (await sGet(FUELREQ_KEY, null)) || {};
  await sSet(FUELREQ_KEY, { ...S,
    bewegungen: [...(S.bewegungen || []), { id: "alt", maId: ANNA.id, betrag: -schuld, grund: "alt", createdAt: "2026-10-01T08:00:00.000Z" }],
    konten: { [ANNA.id]: { aufrechnungFreigeschaltet: true } } });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  return u.anfragen.find((y) => y.id === a.id).transaktion;
}

describe("die Aufrechnung zählt als ausgezahlt — eine Basis für Konto und Statistik", () => {
  it("die Basis : der ausgezahlte (freigegebene) Betrag, ältere Belege fallen auf das Gesendete zurück", () => {
    expect(belegBasis({ betragAusgezahlt: 50, betragGesendet: 40 })).toBe(50);
    expect(belegBasis({ betragGesendet: 40 })).toBe(40);
    expect(verbuchteBelegDifferenz({ status: "eingereicht", belegBetrag: 40, betragAusgezahlt: 50, betragGesendet: 40 })).toBe(-10);
  });

  it("der Fall des Koordinators : Beleg 40 auf 50 freigegeben (10 aufgerechnet, 40 bar) → 10 € Schuld", async () => {
    const tx = await mitAufrechnung(10);
    expect(tx.betrag, "40 € bar gesendet").toBe(40);
    expect(await saldo(), "die Altschuld ist aufgerechnet").toBe(0);
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40 });
    expect(await saldo()).toBe(-10);
    const b = ((await sGet(FUELREQ_KEY, null)).belege || []).find((x) => x.transaktionId === tx.id);
    expect(b).toMatchObject({ betragGesendet: 40, betragAusgezahlt: 50, verbuchtDifferenz: -10 });
  });

  it("die Prüfung rechnet auf derselben Basis nach", async () => {
    const tx = await mitAufrechnung(10);
    const r = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40 });
    await kraftstoffRepository.belegPruefen({ belegId: r.beleg.id, betragFinal: 45, bearbeiter: "Kraftstoff" });
    expect(await saldo(), "45 auf 50 ausgezahlt : 5 € Schuld").toBe(-5);
  });

  it("ohne Aufrechnung ändert sich nichts", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((y) => y.id === a.id).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40 });
    expect(await saldo()).toBe(-10);
  });
});
