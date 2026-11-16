// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « abwesenheit » — banc de COMPORTEMENT.
//  A4 · les cloches « Krank im Urlaub » et « Krank gemeldet (Durchführung) » disaient
//  leurs jours en ISO brut (2026-11-04), les autres cloches du module en TT.MM.JJJJ.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { krankImUrlaubWirkung } from "../../modules/abwesenheit/wirkung.js";
import { krankAusDurchfuehrung } from "../../modules/abwesenheit/ausDurchfuehrung.js";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, []);
  vi.restoreAllMocks();
});

describe("A4 · les cloches disent leurs jours en TT.MM.JJJJ", () => {
  it("« Krank im genehmigten Urlaub » : 04.11.2026, pas 2026-11-04", () => {
    const sende = vi.spyOn(notificationsRepository, "sende").mockResolvedValue(true);
    const urlaub = { id: "u1", typ: "urlaub", status: "genehmigt", name: "Berta Banc", von: "2026-11-02", bis: "2026-11-06" };
    const krank = { id: "k1", typ: "krank", status: "genehmigt", name: "Berta Banc", von: "2026-11-04", bis: "2026-11-05" };
    const r = krankImUrlaubWirkung(krank, { antraege: [urlaub, krank] });
    expect(r.tage).toBe(2);
    expect(sende).toHaveBeenCalled();
    for (const [m] of sende.mock.calls) {
      expect(m.text).toContain("04.11.2026 – 05.11.2026");
      expect(m.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    }
  });

  it("« Krank gemeldet (Durchführung) » : 04.11.2026, pas 2026-11-04", async () => {
    const sende = vi.spyOn(notificationsRepository, "sende").mockResolvedValue(true);
    await krankAusDurchfuehrung({ name: "Berta Banc", tag: "2026-11-04", akteur: "Banc" });
    expect(sende).toHaveBeenCalledTimes(1);
    const [m] = sende.mock.calls[0];
    expect(m.text).toContain("04.11.2026");
    expect(m.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
});
