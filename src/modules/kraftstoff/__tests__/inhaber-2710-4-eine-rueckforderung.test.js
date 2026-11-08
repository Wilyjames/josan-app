// ============================================================
//  27.10.2026 — KOORDINATOR (Inhaber-Entscheide Kraftstoff) : von den
//  Kraftstoffkosten-Regeln die nehmen, die die Lohn-Aufrechnung braucht, und
//  sie zur einzigen machen.
//
//  Gemessen : eine entfallene Anfrage forderte auf ZWEI Wegen verschieden viel
//  zurück, sobald bei der Freigabe eine alte Schuld aufgerechnet worden war —
//    · die Rückzahlung (`rueckzahlungsFaelle`, und damit die Lohnzeile von
//      Entscheid 1) : der FREIGEGEBENE Betrag, abzüglich der schon verbuchten
//      Belegdifferenz ;
//    · « fehlendes Geld » (`vorschussFehlend`, das Konto, von dort der
//      Lohnabzug) : nur das BAR GESENDETE (`tx.betrag`) — die aufgerechnete
//      Schuld blieb getilgt, für eine Fahrt, die nicht stattfand ; und bei einer
//      vollständig aufgerechneten Freigabe (0 € gesendet) lehnte die Tür ab.
//  Die eine Regel : `rueckforderungBetrag` (logic.js), beide Türen lesen sie.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { rueckforderungBetrag } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const KF = "kraftstoff";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const saldo = async () => (await kraftstoffRepository.uebersicht(ANNA.id)).saldo;

/** Anna schuldet `schuld` €, die Aufrechnung ist freigeschaltet, 50 € werden freigegeben. */
async function mitAufrechnung(schuld) {
  const a = await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name,
    zielAdresse: "Speyer", betragVorschlag: 50 });
  const S = (await sGet(FUELREQ_KEY, null)) || {};
  await sSet(FUELREQ_KEY, { ...S,
    bewegungen: [...(S.bewegungen || []), { id: "alt", maId: ANNA.id, betrag: -schuld, grund: "alt", createdAt: "2026-10-01T08:00:00.000Z" }],
    konten: { [ANNA.id]: { aufrechnungFreigeschaltet: true } } });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const x = u.anfragen.find((y) => y.id === a.id);
  return { anfrage: x, tx: x.transaktion };
}

describe("eine Rückforderung, eine Regel — die der Lohn-Aufrechnung", () => {
  it("die Regel : freigegebener Betrag abzüglich der verbuchten Belegdifferenz", () => {
    expect(rueckforderungBetrag({ betragFreigegeben: 50 }, null)).toBe(50);
    expect(rueckforderungBetrag({ betragFreigegeben: 50 }, { status: "geprueft", verbuchtDifferenz: -12.57 })).toBe(37.43);
  });

  it("teilweise aufgerechnet : fehlendes Geld bucht den freigegebenen Betrag, nicht nur das Gesendete", async () => {
    const { anfrage, tx } = await mitAufrechnung(10);
    expect(tx.betrag, "10 € aufgerechnet, 40 € gesendet").toBe(40);
    expect(await saldo()).toBe(0);
    await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "Schicht entfallen" }, "Kraftstoff", KF);
    expect(await saldo(), "die getilgte Schuld (10) und das Gesendete (40)").toBe(-50);
    expect(rueckforderungBetrag(anfrage, anfrage.beleg)).toBe(50);
  });

  it("vollständig aufgerechnet (0 € gesendet) : die Tür bucht trotzdem", async () => {
    const { tx } = await mitAufrechnung(60);
    expect(tx.betrag).toBe(0);
    await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "Schicht entfallen" }, "Kraftstoff", KF);
    expect(await saldo()).toBe(-60);
  });

  it("beide Türen lesen dieselbe Regel", () => {
    const logic = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/logic.js"), "utf8");
    const repo = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/repository.js"), "utf8");
    expect(logic).toMatch(/const betrag = rueckforderungBetrag\(a, a\.beleg\);/);
    expect(repo).toMatch(/const rest = rund2\(-rueckforderungBetrag\(/);
  });
});
