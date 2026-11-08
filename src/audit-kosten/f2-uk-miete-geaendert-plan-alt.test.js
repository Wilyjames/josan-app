// AUDIT-KOSTEN F2-UK4 — Vertrag aendern (Miete 700 → 800) : les échéances futures déjà plantées gardent 700,
// et « Zahlungsplan bis heute » ne les remet pas (anti-doublon : « l'existante fait foi »).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository } from "../modules/unterkunft/repository.js";
import { sollKostenMonat, zahlungStatus } from "../modules/unterkunft/logic.js";

const A = "AUDIT-KOSTEN";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: A, rolle: "Verwaltung" }); });

describe("F2-UK4 Mieterhöhung × échéancier", () => {
  it("après hausse, l'échéance de mars 2027 réclame 800 et 700 versés ne la soldent pas", async () => {
    const h = await unterkunftRepository.anlegen({ name: "AUDIT-Haus", typ: "Haus", adresse: "AUDIT-Str. 3, 68159 Mannheim", baustelle: "AUDIT-BS", plaetze: 4 }, A);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: h.id, partner: "AUDIT-V", von: "2026-11-01", bis: "2027-06-30", betrag: 700 }, A);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-06", A);
    await unterkunftVertragRepository.aendern(v.id, { betrag: 800 }, A);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2027-06", A);
    const u = (await unterkunftRepository.liste()).find((x) => x.id === h.id);
    expect(sollKostenMonat(u, await unterkunftVertragRepository.liste(), "2027-03"), "Statistik : 800 (vert)").toBe(800);
    const z = (await unterkunftZahlungRepository.liste()).find((x) => x.id === `uz:${v.id}:2027-03`);
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 700 }, A);
    const nz = (await unterkunftZahlungRepository.liste()).find((x) => x.id === z.id);
    expect(nz.betragSoll, "ROUGE : l'échéance garde l'ancien loyer").toBe(800);
    expect(zahlungStatus(nz, "2027-03-20"), "ROUGE : 700 sur 800 dus s'affiche « Bezahlt »").toBe("Teilbezahlt");
  });
});
