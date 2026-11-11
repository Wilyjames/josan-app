// M2.audit-verwaltung · AV-02 — BANC .ROUGE. Faute : src/modules/verwaltung/logic.js:161 (dokumentPruefung).
// Une pièce saisie AVANT le Stichtag (2026-08-04) et RENOUVELÉE ensuite (nouvelle échéance, pas de
// nouveau contrôle) : le repository retire bien `pruefung` (S205-2), mais le Bestandsschutz lit
// `createdAt` (ancien) et rend « geprueft » — la pièce neuve, jamais contrôlée, ne bloque pas le plan.
// ATTENDU APRÈS CORRECTION : « ungeprueft », et l'homme n'est pas planifiable sur la fonction.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { dokumentPruefung } from "../../modules/verwaltung/logic.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-02 .rouge — renouvellement d'une pièce de Bestand sans contrôle", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  afterEach(() => { vi.useRealTimers(); });
  it("la pièce renouvelée sans contrôle repart « ungeprueft »", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-06-01T08:00:00Z"));
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "Erfundener Schein", kategorie: "schein" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m-erf", typId: t.id, ablaufAm: "2026-12-31" });
    vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
    await verwaltungRepository.dokumentSpeichern({ id: d.id, mitarbeiterId: "m-erf", typId: t.id, ablaufAm: "2028-12-31" });
    const x = (await verwaltungRepository.uebersicht()).maDokumente.find((y) => y.id === d.id);
    expect(x.pruefung).toBeUndefined();          // S205-2 a bien retiré le contrôle
    expect(dokumentPruefung(x)).toBe("ungeprueft"); // ROUGE aujourd'hui : « geprueft » (Bestandsschutz)
  });
});
