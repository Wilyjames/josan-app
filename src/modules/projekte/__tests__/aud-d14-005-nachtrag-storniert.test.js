// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D14-005.
//  « Un Nachtrag saisi par erreur : aucun bouton Stornieren ». La porte
//  l'annonçait pourtant (`@rueckweg nachtragStatus — un Nachtrag saisi se
//  retire par son statut (storniert)`, projekte/repository.js) et le statut
//  n'existait pas : NACHTRAG_STATUS s'arrêtait à « abgerechnet ». Le statut
//  `storniert` part d'erfasst, ou de Prüfung (jamais d'un refus, qui se retravaille), porte son motif,
//  ne compte plus dans les montants ouverts, et ne repart nulle part.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { NACHTRAG_STATUS } from "../logic.js";
import { NACHTRAG_UEBERGANG, NACHTRAG_STATUS_WORT, nachtragUebergangFehler, nachtragUebersicht } from "../nachtrag.js";
import { projekteRepository } from "../repository.js";
import { nachtragEinreichen } from "../../../lib/befehle.metier.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => setDemo(false));

describe("AUD-D14-005 · Nachtrag storniert", () => {
  it("le statut existe, avec son mot, et ses chemins", () => {
    expect(NACHTRAG_STATUS).toContain("storniert");
    expect(NACHTRAG_STATUS_WORT.storniert).toBe("Storniert");
    for (const von of ["erfasst", "pruefung"]) expect(nachtragUebergangFehler(von, "storniert")).toBeNull();
    // un refus se retravaille, il ne s'efface pas (nachtrag.js, NACHTRAG_UEBERGANG) : pas de storno depuis abgelehnt
    for (const von of ["eingereicht", "genehmigt", "abgelehnt", "abgerechnet"]) expect(nachtragUebergangFehler(von, "storniert")).toBeTruthy();
    expect(NACHTRAG_UEBERGANG.storniert).toEqual([]);
  });
  it("la porte stornieren et le motif est exigé par la commande", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P1", betreff: "Irrtum", betrag: 120 }, "PM");
    await expect(nachtragEinreichen({ nachtrag: n, status: "storniert", akteur: "PM", drole: "projektmanager", notiz: "" }))
      .rejects.toThrow(/Grund/);
    const s = await projekteRepository.nachtragStatus(n.id, "storniert", "PM", "doppelt erfasst");
    expect(s.status).toBe("storniert");
    expect(s.verlauf.at(-1)).toMatchObject({ von: "erfasst", nach: "storniert", notiz: "doppelt erfasst" });
    const u = nachtragUebersicht([s, { ...n, id: "x2", status: "erfasst" }]);
    expect(u.storniert).toBe(1);
    expect(u.offenCt, "un storno ne reste pas une créance ouverte").toBe(12000);
  });
  it("l'écran propose le pas et demande le motif", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/storniert:\s*"stornieren"/);
    expect(src).toMatch(/s === "storniert"/);
  });
});
