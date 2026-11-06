// AUDIT-KOSTEN F2-UK1 — Vertrag beendet : les échéances planifiées après le terme restent « Überfällig ».
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository } from "../modules/unterkunft/repository.js";
import { zahlungStatus, sollKostenMonat } from "../modules/unterkunft/logic.js";

const A = "AUDIT-KOSTEN";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: A, rolle: "Verwaltung" }); });

describe("F2-UK1 plan d'échéances × Vertrag beenden", () => {
  it("après beenden au 30.06, juillet–décembre ne doivent plus être dus", async () => {
    const h = await unterkunftRepository.anlegen({ name: "AUDIT-Haus", typ: "Haus", adresse: "AUDIT-Str. 1, 68159 Mannheim", baustelle: "AUDIT-BS", plaetze: 4 }, A);
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: h.id, partner: "AUDIT-V", von: "2026-01-01", bis: "", betrag: 900 }, A);
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-12", A);
    await unterkunftVertragRepository.beenden(v.id, "2026-06-30", A, "Auszug");
    const vs = await unterkunftVertragRepository.liste();
    const u = (await unterkunftRepository.liste()).find((x) => x.id === h.id);
    expect(sollKostenMonat(u, vs, "2026-09"), "la Statistik ne compte plus septembre (vert)").toBe(0);
    const zs = await unterkunftZahlungRepository.liste();
    const nachEnde = zs.filter((z) => z.monat > "2026-06").map((z) => [z.monat, z.betragSoll, zahlungStatus(z, "2026-12-15")]);
    // ROUGE : 6 échéances à 900 € « Überfällig » survivent au terme — l'Übersicht (Fälligkeiten) les réclame.
    expect(nachEnde.filter((x) => x[2] === "Überfällig"), "échéances fantômes après le terme").toEqual([]);
  });
});
