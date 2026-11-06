// AUDIT-KOSTEN F2-UK2 — korrigieren(monat) garde l'id déterministe uz:<vertrag>:<ancien mois> ;
// replanifier recrée alors une 2e échéance pour le mois visé et laisse l'ancien mois sans échéance.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository } from "../modules/unterkunft/repository.js";

const A = "AUDIT-KOSTEN";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: A, rolle: "Verwaltung" }); });

describe("F2-UK2 Zahlung korrigieren (Monat) × planErzeugen", () => {
  it("un loyer par mois après correction de mois puis « Zahlungsplan bis heute »", async () => {
    const h = await unterkunftRepository.anlegen({ name: "AUDIT-Haus", typ: "Haus", adresse: "AUDIT-Str. 1, 68159 Mannheim", baustelle: "AUDIT-BS", plaetze: 4 }, A);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: h.id, partner: "AUDIT-V", von: "2026-03-01", bis: "2026-05-31", betrag: 700 }, A);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-05", A);
    // Le versement de mars a été saisi sur l'échéance de mars, mais il concernait avril : on corrige le MOIS.
    await unterkunftZahlungRepository.erfassen(`uz:${v.id}:2026-03`, { betrag: 700, bezahltAm: "2026-04-02" }, A);
    await unterkunftZahlungRepository.korrigieren(`uz:${v.id}:2026-03`, { monat: "2026-04" }, "falscher Monat", A);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-05", A);   // bouton « Zahlungsplan bis heute »
    const zs = (await unterkunftZahlungRepository.liste()).filter((z) => z.vertragId === v.id);
    const jeMonat = {}; for (const z of zs) jeMonat[z.monat] = (jeMonat[z.monat] || 0) + 1;
    // ROUGE attendu : avril porte 2 échéances (Soll 1.400 €), mars aucune.
    expect(jeMonat).toEqual({ "2026-03": 1, "2026-04": 1, "2026-05": 1 });
  });
});
