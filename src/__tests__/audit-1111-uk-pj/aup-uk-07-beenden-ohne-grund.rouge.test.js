// AUDIT 1111 · aup-uk-07 — ancien constat VT #111 (VT2609 app-befunde), ENCORE
// PRÉSENT côté porte : Vertrag.beenden et Zuordnung.beenden
// (unterkunft/repository.js) acceptent un motif vide et journalisent
// `grund: null`, alors que leurs jumelles wiederOeffnen l'exigent (« Grund …
// ist Pflicht »). Seul le `pflicht` de la boîte d'écran protège aujourd'hui.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { unterkunftVertragRepository, unterkunftZuordnungRepository, UNTERKUNFT_VERTRAG_KEY,
  UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_KEY } from "../../modules/unterkunft/repository.js";

beforeEach(() => {
  setDemo(true);
  MEM[UNTERKUNFT_KEY] = { unterkuenfte: [{ id: "u1", name: "Haus Test", plaetze: 2, belegungen: [], zahlungen: [] }] };
  MEM[UNTERKUNFT_VERTRAG_KEY] = { vertraege: [{ id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2027-12-31", betrag: 1000, status: "Aktiv" }] };
  MEM[UNTERKUNFT_ZUORDNUNG_KEY] = { zuordnungen: [{ id: "z1", unterkunftId: "u1", baustelle: "Baustelle Test", von: "2026-11-01", bis: "2027-03-31", geplant: 2 }] };
});

describe("aup-uk-07 · clore un bail ou une Zuordnung demande un motif, comme les rouvrir", () => {
  it("Vertrag.beenden avec motif blanc : refusé", async () => {
    await expect(unterkunftVertragRepository.beenden("v1", "2026-12-31", "Test", "   ", "ruf-1")).rejects.toThrow(/Grund/);
  });
  it("Zuordnung.beenden avec motif blanc : refusé", async () => {
    await expect(unterkunftZuordnungRepository.beenden("z1", "2026-12-31", "Test", "   ")).rejects.toThrow(/Grund/);
  });
});
