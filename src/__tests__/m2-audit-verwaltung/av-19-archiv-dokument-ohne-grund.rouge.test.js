// M2.audit-verwaltung · AV-19 (ancien audit VT2609 app-befunde #69, ENCORE PRÉSENTE sur 32i) — BANC .ROUGE.
// Faute : src/modules/verwaltung/repository.js:~921 (dokumentLoeschen) ne pose que `deletedAt` sur la pièce ;
// motif et auteur ne vont qu'au Verlauf. La corbeille (VerwaltungBereich.jsx:~1429) ne montre que la date.
// ATTENDU APRÈS CORRECTION : la pièce archivée porte le motif et l'auteur du retrait.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-19 .rouge — corbeille des pièces sans motif ni auteur", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("le motif et l'auteur du retrait se lisent sur la pièce archivée", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Erfundener Schein", kategorie: "sonstiges" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m-erf", typId: typ.id, ausgestelltAm: "2026-01-02", ablaufAm: "2027-01-02" });
    await verwaltungRepository.dokumentLoeschen(d.id, { akteur: "Verwalterin Erfunden", grund: "Doppelt erfasst" });
    const weg = (await verwaltungRepository.uebersicht()).maDokumente.find((x) => x.id === d.id);
    expect(weg && weg.deletedAt).toBeTruthy();
    expect(JSON.stringify(weg)).toContain("Doppelt erfasst");        // ROUGE aujourd'hui
    expect(JSON.stringify(weg)).toContain("Verwalterin Erfunden");
  });
});
