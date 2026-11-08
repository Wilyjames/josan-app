// ============================================================
//  LAUF 4 · banc · la relance du Kraftstoff porte la clef d'envoi de l'écran
//  (05.11.2026). LeitstandBelege frappe un clientRequestId par relance et la
//  porte n'avale plus que le rejeu de la même clef : le banc en frappe une
//  par geste (le double clic du même geste la rejoue, un autre geste en porte
//  une neuve). Sans elle, DOUBLE CLICK et IDEMPOTENCE mesuraient deux crans.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { AUFRUFER } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m03", name: "Camille Perrin", status: "angenommen", betragFreigegeben: 300, nr: 1 }],
    transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m03", betrag: 300, gesendetAm: "2026-11-26T08:00:00.000Z" }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", betragGesendet: 300, verbuchtDifferenz: 0, createdAt: "2026-11-26T08:00:00.000Z" }],
    bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
});

describe("banc · kraftstoffRepository.erinnern · la clef d'envoi", () => {
  const ctx = (id) => ({ akteur: { name: "Hakan Öz", drole: "kraftstoff" }, geste: { id, eingabe: {} } });
  it("une clef par geste, stable pour le même geste", async () => {
    const r1 = await AUFRUFER["kraftstoffRepository.erinnern"]({}, ctx("g-1"));
    const r2 = await AUFRUFER["kraftstoffRepository.erinnern"]({}, ctx("g-1"));
    expect(r1.args[0]).toMatchObject({ belegId: "b1", clientRequestId: "lauf4:g-1" });
    expect(r2.args[0].clientRequestId).toBe(r1.args[0].clientRequestId);
  });
  it("un autre geste porte une clef neuve ; une clef nommée par le geste l'emporte", async () => {
    const r = await AUFRUFER["kraftstoffRepository.erinnern"]({}, ctx("g-2"));
    expect(r.args[0].clientRequestId).toBe("lauf4:g-2");
    const n = await AUFRUFER["kraftstoffRepository.erinnern"]({ clientRequestId: "ruf-x" }, ctx("g-2"));
    expect(n.args[0].clientRequestId).toBe("ruf-x");
  });
});
