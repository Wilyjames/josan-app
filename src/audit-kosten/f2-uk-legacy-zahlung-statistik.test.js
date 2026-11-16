// AUDIT-KOSTEN F2-UK3 — une Miete encaissée par la porte « maison sans plan » (zahlungErfassen,
// u.zahlungen) remonte-t-elle à la Statistik (kostenAusUnterkunft) ?
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";
import { kostenAusUnterkunft } from "../modules/statistik/sammler.js";

const A = "AUDIT-KOSTEN";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: A, rolle: "Verwaltung" }); });

describe("F2-UK3 Zahlung legacy → Statistik", () => {
  it("600 € versés en octobre pour une maison sans contrat ni plan", async () => {
    const h = await unterkunftRepository.anlegen({ name: "AUDIT-Pension", typ: "Pension", adresse: "AUDIT-Str. 2, 68159 Mannheim", baustelle: "AUDIT-BS", plaetze: 2 }, A);
    await unterkunftRepository.zahlungErfassen(h.id, { monat: "2026-10", betrag: 600, bezahltAm: "2026-10-05" }, A);
    const unterkuenfte = await unterkunftRepository.liste();
    const pos = kostenAusUnterkunft({ unterkuenfte }, { bisMonat: "2026-10", unterkunftZuordnungen: [], unterkunftVertraege: [], unterkunftZahlungen: [] })
      .filter((p) => p.quelleId === h.id);
    const summe = pos.reduce((s, p) => s + p.betrag, 0);
    expect(summe, "ROUGE si la Miete versée n'atteint pas la Statistik").toBe(600);
  });
});
