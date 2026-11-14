// M2.audit-verwaltung · AV-17 — BANC .ROUGE. Faute : src/modules/verwaltung/repository.js:1796 et 1868-1875
// (schulungSpeichern). monatsWache ne juge que le mois de `von` et celui de `bis` : une Schulung du
// 28.09 au 02.11 traverse octobre CLOS sans refus, et y pose des jours non planifiables et des heures.
// ATTENDU APRÈS CORRECTION : refus « Monat abgeschlossen » (ou équivalent).
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-17 .rouge — une Schulung traverse un mois clos", () => {
  it("témoin : une Schulung qui COMMENCE en octobre clos est refusée", async () => {
    for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
    MEM[ABSCHLUSS_KEY] = { "2026-10": { status: "geschlossen" } };
    await expect(verwaltungRepository.schulungSpeichern({ mitarbeiterId: "m-erf", thema: "Erfundene Schulung", von: "2026-10-05", bis: "2026-10-06", kosten: 50 })).rejects.toThrow();
  });
  it("une Schulung du 28.09 au 02.11 (octobre clos au milieu) est refusée", async () => {
    for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
    MEM[ABSCHLUSS_KEY] = { "2026-10": { status: "geschlossen" } };
    await expect(verwaltungRepository.schulungSpeichern({ mitarbeiterId: "m-erf", thema: "Erfundene Schulung", von: "2026-09-28", bis: "2026-11-02", kosten: 50 })).rejects.toThrow();   // ROUGE aujourd'hui : acceptée
  });
});
