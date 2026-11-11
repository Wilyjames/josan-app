// REV-FUHRPARK 3 (11.11.2026, F13 de l'audit datencenter) — l'Ereignis « TÜV »
// écrit depuis la boîte TÜV & Wartung disait « gültig bis 2028-03-15 » (ISO brut,
// lu tel quel dans la liste des Ereignisse et le Verlauf) → « gültig bis 15.03.2028 ».
// Aucun identifiant de cloche ne dérive de ce texte (grep : seul tuevNeu.js l'écrit).
import { describe, it, expect, vi } from "vitest";
import { tuevNeuEintragen } from "../../modules/fuhrpark/tuevNeu.js";

describe("REV-FUHRPARK 3 · le nouveau TÜV se lit en date allemande", () => {
  it("15.03.2028 saisi → Ereignis « Neuer TÜV eingetragen — gültig bis 15.03.2028 »", async () => {
    const fp = { speichern: vi.fn(async () => {}), ereignisSpeichern: vi.fn(async () => {}) };
    const iso = await tuevNeuEintragen(fp, { id: "fz9", kennzeichen: "XX-T 9" }, "15.03.2028", vi.fn(), new Date("2026-10-30T10:00:00Z"));
    expect(iso).toBe("2028-03-15");
    const b = fp.ereignisSpeichern.mock.calls[0][0].beschreibung;
    expect(b).toBe("Neuer TÜV eingetragen — gültig bis 15.03.2028");
    expect(b).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
  it("31.12.2027 (fin d'année, Berlin) ne glisse pas d'un jour", async () => {
    const fp = { speichern: vi.fn(async () => {}), ereignisSpeichern: vi.fn(async () => {}) };
    await tuevNeuEintragen(fp, { id: "fz9" }, "31.12.2027", vi.fn());
    expect(fp.ereignisSpeichern.mock.calls[0][0].beschreibung).toBe("Neuer TÜV eingetragen — gültig bis 31.12.2027");
  });
});
